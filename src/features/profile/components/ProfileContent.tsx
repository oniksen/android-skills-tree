"use client";

import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { clearFirestorePersistence } from "@/lib/firestore-persistence";
import { logout } from "@/features/auth";
import { useUserProgress, useUserSettings } from "@/hooks";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { levels } from "@/data/levels";
import { ProfileSkeleton } from "@/shared/ui/skeletons";
import ProfileHeroCard from "@/features/profile/components/ProfileHeroCard";
import ProfileSettingsCard from "@/features/profile/components/ProfileSettingsCard";

const EASE = [0.22, 1, 0.36, 1] as const;

const LEVEL_COLORS: Record<string, string> = {
  junior: "text-green-400",
  middle: "text-blue-400",
  senior: "text-amber-400",
};

interface ProfileContentProps {
  onClose?: () => void;
  headingId?: string;
  /** `modal` keeps the single-column flow used inside `ProfileModal`. */
  variant?: "page" | "modal";
}

export default function ProfileContent({
  onClose,
  headingId = "profile-heading",
  variant = "page",
}: ProfileContentProps) {
  const { email, loading: authLoading } = useFirebaseAuth();
  const { progress, loading: progressLoading } = useUserProgress();
  const { loading: settingsLoading } = useUserSettings();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await signOut(auth);
      await logout();
      onClose?.();
      // Wipes the previous account's cached documents; a full reload is
      // required because the terminated Firestore client cannot be reused.
      await clearFirestorePersistence();
      window.location.assign("/");
    } finally {
      setLoggingOut(false);
    }
  };

  if (authLoading || progressLoading || settingsLoading) {
    return <ProfileSkeleton />;
  }

  const currentLevel =
    levels.find((level) => level.id === (progress?.currentLevelId ?? levels[0].id)) ??
    levels[0];

  const hero = (
    <ProfileHeroCard
      email={email}
      levelName={currentLevel.name}
      levelColor={LEVEL_COLORS[currentLevel.slug] ?? "text-blue-400"}
      headingId={headingId}
    />
  );

  const settingsCard = <ProfileSettingsCard />;

  const logoutCard = (
    <div className="card-surface flex w-full items-center justify-between gap-4 rounded-lg p-4">
      <span className="font-mono text-xs text-slate-500">
        Завершить текущую сессию
      </span>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loggingOut}
        className="flex items-center justify-center gap-2 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2 font-mono text-xs text-red-500 transition-colors hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loggingOut ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogOut className="h-4 w-4" />
        )}
        выйти из аккаунта
      </button>
    </div>
  );

  if (variant !== "page") {
    return (
      <div className="space-y-4">
        {hero}
        {settingsCard}
        {logoutCard}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="w-full space-y-4"
    >
      {hero}
      {settingsCard}
      {logoutCard}
    </motion.div>
  );
}
