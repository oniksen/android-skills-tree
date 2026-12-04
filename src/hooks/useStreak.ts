"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useToast } from "@/shared/lib/toast-context";
import { patchCachedUserState } from "@/shared/lib/user-state-store";
import { STREAK_FREEZE_ITEM_ID } from "@/data/shop";
import { isPermissionDenied } from "@/shared/lib/permission-denied";
import { isQuotaExceeded } from "@/shared/lib/quota";
import { useFirebaseAuth } from "./useFirebaseAuth";
import { useUserState } from "./useUserState";
import { useServices } from "@/composition/services-context";
import {
  computeStreaks,
  getLocalDayString,
  shiftDay,
  type AutoFreezeReport,
  type StreakData,
} from "@/core/domain/streak";

export interface StreakDay {
  date: string;
  active: boolean;
  frozen: boolean;
  isToday: boolean;
}

const EMPTY_DAYS: string[] = [];

export function useStreak() {
  const { commands } = useServices();
  const { uid, loading: authLoading } = useFirebaseAuth();
  const { state, loading: stateLoading } = useUserState();
  const toast = useToast();
  const showToast = toast.show;

  const [autoFreeze, setAutoFreeze] = useState<AutoFreezeReport | null>(null);

  const signedOut = !authLoading && !uid;
  const streak: StreakData | null = signedOut ? null : (state?.streak ?? null);

  const applied = useMemo(() => {
    if (!streak) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null as string | null,
        activeDays: [] as string[],
        frozenDays: [] as string[],
      };
    }
    const today = getLocalDayString();
    const streaks = computeStreaks(streak.activeDays, streak.frozenDays, today);
    return {
      currentStreak: streaks.currentStreak,
      longestStreak: streaks.longestStreak,
      lastActiveDate: streak.lastActiveDate || null,
      activeDays: streak.activeDays,
      frozenDays: streak.frozenDays,
    };
  }, [streak]);

  const displayActiveDays = signedOut ? EMPTY_DAYS : applied.activeDays;
  const displayFrozenDays = signedOut ? EMPTY_DAYS : applied.frozenDays;

  const syncStreak = useCallback(async () => {
    if (!uid) return null;
    try {
      const result = await commands.syncStreak();
      return result;
    } catch (error) {
      console.error("Error syncing streak:", error);
      if (isPermissionDenied(error)) {
        showToast("Для отслеживания прогресса обратитесь к администратору.");
      }
      if (isQuotaExceeded(error)) {
        showToast("Квота Firestore исчерпана. Повторите позже.");
      }
      return null;
    }
  }, [commands, uid, showToast]);

  useEffect(() => {
    if (!uid) return;

    const runKey = (freezeBalance: number) =>
      `${getLocalDayString()}::${freezeBalance}`;

    const currentFreezeBalance = () => {
      const currency = state?.currency;
      // reuse domain helper via services? compute locally:
      return currency?.items?.[STREAK_FREEZE_ITEM_ID] ?? 0;
    };

    let cancelled = false;

    const tryRun = () => {
      if (cancelled) return;
      const balance = currentFreezeBalance();
      const key = `autoFreezeRunKey:${uid}`;
      const last = sessionStorage.getItem(key);
      const next = runKey(balance);
      if (last === next) return;
      sessionStorage.setItem(key, next);

      void commands
        .applyAutoFreezesOnce(true)
        .then((report) => {
          if (cancelled || !report) return;
          setAutoFreeze(report);
          patchCachedUserState(uid, {
            streak: {
              activeDays: state?.streak?.activeDays ?? [],
              frozenDays: [...(state?.streak?.frozenDays ?? []), ...report.frozen],
              lastActiveDate: state?.streak?.lastActiveDate ?? getLocalDayString(),
              currentStreak: report.currentStreak,
              longestStreak: report.longestStreak,
              updatedAt: new Date(),
            },
            currency: state?.currency
              ? {
                  ...state.currency,
                  items: {
                    ...(state.currency.items ?? {}),
                    [STREAK_FREEZE_ITEM_ID]: (state.currency.items?.[STREAK_FREEZE_ITEM_ID] ?? 0) - report.frozen.length,
                  },
                  updatedAt: new Date(),
                }
              : state?.currency,
          });
        })
        .catch((error) => {
          console.error("Error applying auto freezes:", error);
          if (isPermissionDenied(error)) {
            showToast("Для отслеживания прогресса обратитесь к администратору.");
          }
          if (isQuotaExceeded(error)) {
            showToast("Квота Firestore исчерпана. Повторите позже.");
          }
        });
    };

    tryRun();

    const interval = window.setInterval(tryRun, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") tryRun();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", tryRun);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", tryRun);
    };
  }, [commands, uid, showToast, state]);

  const today = getLocalDayString();

  const week: StreakDay[] = useMemo(() => {
    const daysSet = new Set(displayActiveDays);
    const frozenSet = new Set(displayFrozenDays);
    const result: StreakDay[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = shiftDay(today, -i);
      result.push({
        date,
        active: daysSet.has(date),
        frozen: frozenSet.has(date),
        isToday: date === today,
      });
    }
    return result;
  }, [displayActiveDays, displayFrozenDays, today]);

  return {
    currentStreak: signedOut ? 0 : applied.currentStreak,
    longestStreak: signedOut ? 0 : applied.longestStreak,
    lastActiveDate: signedOut ? null : applied.lastActiveDate,
    activeDays: displayActiveDays,
    frozenDays: displayFrozenDays,
    autoFreeze: signedOut ? null : autoFreeze,
    week,
    loading: signedOut ? false : stateLoading,
    syncStreak,
  };
}