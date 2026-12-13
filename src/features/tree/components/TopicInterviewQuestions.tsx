"use client";

import { getQuestionsByTopicId, getQuestionTypeLabel } from "@/data/questions";

/**
 * Interview Q&A lives on the topic page, not inside the study material.
 * Answers are empty in curriculum v1.3.0, so the UI honestly states that
 * the answer is still being prepared.
 */
export default function TopicInterviewQuestions({ topicId }: { topicId: string }) {
  const questions = getQuestionsByTopicId(topicId);

  if (questions.length === 0) return null;

  return (
    <details className="rounded-lg border border-white/[0.06] bg-white/[0.02]">
      <summary className="cursor-pointer select-none px-3 py-2 font-mono text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-300">
        Вопросы на собеседовании · {questions.length}
      </summary>
      <ol className="space-y-3 border-t border-white/[0.06] px-3 py-3">
        {questions.map((question) => (
          <li key={question.id} className="space-y-1">
            <p className="text-sm text-slate-200">
              <span className="mr-2 inline-block align-middle rounded border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 font-mono text-xs text-blue-600">
                {getQuestionTypeLabel(question.type)}
              </span>
              {question.question}
            </p>
            <p className="font-mono text-xs text-slate-500">
              {question.answer.trim() ? question.answer : "Ответ готовится"}
            </p>
          </li>
        ))}
      </ol>
    </details>
  );
}
