"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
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
  "strong-middle": "text-purple-400",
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
  const router = useRouter();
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
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  if (authLoading || progressLoading || settingsLoading) {
    return <ProfileSkeleton variant={variant} />;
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

  const settingsCard = (
    <ProfileSettingsCard loggingOut={loggingOut} onLogout={handleLogout} />
  );

  if (variant !== "page") {
    return (
      <div className="space-y-4">
        {hero}
        {settingsCard}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="mx-auto max-w-3xl space-y-4"
    >
      {hero}
      {settingsCard}
    </motion.div>
  );
}
