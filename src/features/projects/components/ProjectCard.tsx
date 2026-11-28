"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { useServices } from "@/composition/services-context";
import { useToast } from "@/shared/lib/toast-context";
import { isPermissionDenied } from "@/shared/lib/permission-denied";

export default function ProjectCard({ projectId, name, description, requiredTechnologies, levelName, completed }: {
  projectId: string; name: string; description: string; requiredTechnologies: string[]; levelName: string; completed: boolean;
}) {
  const { commands } = useServices();
  const [done, setDone] = useState(completed);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const handleToggle = async () => {
    if (saving) return;
    setSaving(true);
    const newVal = !done;
    setDone(newVal);
    try {
      await commands.toggleProjectCompletion(projectId, newVal);
    } catch (error) {
      setDone(!newVal);
      if (isPermissionDenied(error)) {
        toast.show("Для отслеживания прогресса обратитесь к администратору.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      onClick={handleToggle}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.995 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={`group relative overflow-hidden rounded-lg border p-5 transition-colors cursor-pointer select-none ${
        done
          ? "border-emerald-500/40 bg-emerald-500/[0.07] hover:border-emerald-500/60"
          : "card-surface hover:border-blue-500/40"
      }`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
          done ? "via-emerald-400/50" : "via-blue-400/40"
        } to-transparent`}
      />
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className={`font-semibold ${done ? "text-emerald-600" : "text-white"}`}>{name}</h3>
            <span className={`font-mono text-xs px-2 py-0.5 rounded-md ${
              done ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-800 text-slate-500"
            }`}>
              {levelName}
            </span>
          </div>
          <p className={`text-sm mt-1 ${done ? "text-slate-400" : "text-slate-400"}`}>{description}</p>
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {requiredTechnologies.map(tech => (
              <span
                key={tech}
                className="text-xs bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded-full border border-white/[0.04]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={(e) => {
            e.stopPropagation();
            void handleToggle();
          }}
          disabled={saving}
          aria-label={done ? "Отметить проект как невыполненный" : "Отметить проект как выполненный"}
          aria-pressed={done}
          className={`absolute right-3 top-3 z-10 flex h-5 w-5 items-center justify-center rounded border transition-all ${
            done
              ? "bg-emerald-500 border-emerald-500 text-[#faf9f5]"
              : "border-slate-600 hover:border-slate-400 hover:bg-emerald-500/10"
          }`}
        >
          {saving ? (
            <span className="text-[10px] text-slate-400">...</span>
          ) : (
            <AnimatePresence>
              {done && (
                <motion.span
                  key="check"
                  initial={{ scale: 0, rotate: -40 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 600, damping: 22 }}
                  className="inline-flex"
                >
                  <Check className="h-3 w-3" strokeWidth={3.5} />
                </motion.span>
              )}
            </AnimatePresence>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}