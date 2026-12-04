# Design: Auto-freeze repair + correct streak value + closing yesterday with a freeze

## Problem

Auto-freeze (`applyAutoFreezes`) does not deduct freezes and does not protect the streak in two common cases:

1. The app tab stays open across midnight — the `useStreak` effect runs only once per session (`sessionStorage.autoFreezeDone:{uid}`), so the next day's missed day is never frozen.
2. A freeze is purchased later in the same session after the first (empty) auto-freeze run — the session flag blocks a retry.
3. `applyAutoFreezesOnce()` memoizes the in-flight promise at module scope, so even an explicit retry returns the stale result.

Additionally, after a successful freeze the UI may keep showing the stale balance/streak because the cached `UserState` is not patched, and the returned streak value can be stale (computed from pre-freeze data or not propagated).

## Goals

- Auto-freeze runs whenever a new missed day exists, not only once per tab session.
- A freeze purchased after an earlier run triggers a retry and deducts correctly.
- Yesterday's missed day is closed by a freeze and the streak value returned to callers/UI is the post-freeze value.
- Cached state and UI reflect the deduction immediately.

## Non-goals

- Changing the freeze economy or pricing.
- Adding a manual "apply freeze" button (may follow later).
- Cross-device real-time sync beyond existing Firestore listeners.

## Design

### 0. Create a feature branch

Before any code changes, create a dedicated branch from `main` (or `develop` if that is the current integration branch):

```bash
npm run new:feat -- auto-freeze-streak-fix
```

(or `git checkout -b feat/auto-freeze-streak-fix` from the chosen base). All subsequent changes go on this branch; no commits to `main` directly.

### 1. Retry policy in `useStreak`

Replace the single `sessionStorage.autoFreezeDone:{uid}` flag with a **run key** composed of:

- current local day string (`today`);
- freeze balance (`currency.items.freeze ?? 0`).

Store the last run key in `sessionStorage` as `autoFreezeRunKey:{uid}`. Re-run `applyAutoFreezes` when:

- mount (no key yet);
- `today` changes (detected via a 60s interval + `visibilitychange`/`focus`);
- freeze balance changes (compared against the key).

This keeps the "once per identical situation" dedup while allowing retries when the situation changes (new day, new freezes).

### 2. `applyAutoFreezesOnce` reset

Make the memoized promise resettable: accept an optional `force` boolean. When `force`, clear `autoFreezeInFlight` before starting. The hook calls with `force=true` when the run key changed.

### 3. Closing yesterday with a freeze

`collectMissedDays` already collects consecutive missed days ending yesterday. Ensure `applyAutoFreezes`:

- freezes missed days starting from the most recent (yesterday first) up to available freezes;
- writes `frozenDays` including yesterday;
- recomputes `currentStreak`/`longestStreak` via `computeStreaks(activeDays, nextFrozenDays, today)` where yesterday is now covered → streak is not broken.

Return the post-freeze `currentStreak` and `longestStreak` in `AutoFreezeReport` (extend the type) so callers/UI can use the corrected value instead of recomputing from stale data.

### 4. Cache + UI propagation

After a successful result, call `patchCachedUserState(uid, { streak, currency })` with the post-freeze values (using `new Date()` for `updatedAt`, matching the existing optimistic-cache convention) so the live store and `useStreak` reflect the deduction immediately, before `onSnapshot` arrives.

### 5. Permission-denied flag

Reset `autoFreezePermissionDenied` on sign-out/user change (in `session-reset` path) so a transient denial does not permanently disable auto-freeze for the whole session.

## Files to change

- `src/hooks/useStreak.ts` — retry policy, date-change detection, cache patch.
- `src/adapters/firestore-client/streak-commands.ts` — `applyAutoFreezesOnce(force?)`, return streak in report, reset permission flag hook.
- `src/core/domain/streak.ts` — extend `AutoFreezeReport` with `currentStreak`/`longestStreak`.
- `src/shared/lib/user-state-store.ts` (if exists) — ensure `patchCachedUserState` merges streak/currency.
- Tests: `streak-commands.test.ts`, `useStreak` tests, `streak.test.ts`.

## Acceptance criteria

- Leaving the tab open across midnight and returning triggers a freeze for yesterday when available.
- Buying a freeze after an earlier run triggers a retry and deducts 1 freeze, adding yesterday to `frozenDays`.
- `currentStreak` returned/displayed equals the post-freeze value (streak not reset).
- No duplicate writes for the same run key.
- `npm run lint`, `npm run typecheck`, `npm test` pass.
