"use client";
import { useEffect, useRef, useState } from "react";
import { useServices } from "@/composition/services-context";
import CelebrationModal from "@/shared/ui/CelebrationModal";

export default function LevelUpHandler() {
  const [result, setResult] = useState<{ fromLevel: string; toLevel: string; score: number } | null>(null);
  const checkedRef = useRef(false);
  const { commands } = useServices();

  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    const run = async () => {
      try {
        const r = await commands.checkLevelUp();
        if (r) setResult(r);
      } catch {}
    };
    run();
  }, [commands]);

  if (!result) return null;

  return (
    <CelebrationModal open={true} levelName={result.toLevel} onClose={() => {
      setResult(null);
      window.location.reload();
    }} />
  );
}
