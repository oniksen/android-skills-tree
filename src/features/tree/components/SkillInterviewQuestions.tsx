"use client";

import { getInterviewQuestionsForSkill } from "@/data/study-interview-questions";

/**
 * Interview Q&A lives on the skill page, not inside the study material.
 * The v1.3.0 curriculum ships questions without answers, so the UI states
 * honestly that the answer is still being prepared.
 */
export default function SkillInterviewQuestions({ skillId }: { skillId: string }) {
  const questions = getInterviewQuestionsForSkill(skillId);

  if (questions.length === 0) return null;

  return (
    <details className="rounded-lg border border-white/[0.06] bg-white/[0.02]">
      <summary className="cursor-pointer select-none px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-300">
        Вопросы на собеседовании · {questions.length}
      </summary>
      <ol className="space-y-3 border-t border-white/[0.06] px-3 py-3">
        {questions.map((question, index) => (
          <li key={`${index}-${question.question}`} className="space-y-1">
            <p className="text-sm text-slate-200">{question.question}</p>
            <p className="font-mono text-xs text-slate-500">
              {question.answer.trim() ? question.answer : "Ответ готовится"}
            </p>
          </li>
        ))}
      </ol>
    </details>
  );
}
