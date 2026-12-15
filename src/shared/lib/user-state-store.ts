import { createLiveStore } from "./live-store";
import { registerSessionReset } from "./session-reset";
import type { UserState } from "@/types";

export const userStateStore = createLiveStore<UserState>();

registerSessionReset(() => {
  userStateStore.disposeAll();
});

export function setCachedUserState(uid: string, state: UserState): void {
  userStateStore.set(uid, state);
}

/**
 * Applies a change to the latest cached state. Prefer it over a blind patch
 * when the new value is derived from data: the Firestore listener can deliver
 * a newer snapshot between a click and its optimistic update, and a patch
 * built from the old closure would overwrite it.
 */
export function updateCachedUserState(
  uid: string,
  updater: (state: UserState) => UserState,
): void {
  const current = userStateStore.peek(uid).data;
  if (!current) return;
  userStateStore.set(uid, updater(current));
}

export function patchCachedUserState(uid: string, patch: Partial<UserState>): void {
  updateCachedUserState(uid, (current) => ({ ...current, ...patch }));
}