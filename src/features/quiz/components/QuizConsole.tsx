"use client";

import { useEffect, useRef, useState } from "react";
import { interviewTurn } from "@/features/quiz/actions/interview-turn";
import type { Question } from "@/data/questions/types";
import { getQuestionTypeLabel } from "@/data/questions";
import {
  filterQuizPool,
  getTrackIdForLevel,
} from "@/features/quiz/model/quiz-question-loader";
import { useQuizQuestions } from "@/features/quiz/model/use-quiz-questions";
import {
  activeQuizQuestion,
  quizPoolKey,
  type QuizSelection,
} from "@/features/quiz/model/quiz-session";
import { useUserProgress } from "@/hooks/useUserProgress";
import { levels } from "@/data/levels";
import { useUserSettings } from "@/hooks/useUserSettings";
import { useAssessments } from "@/hooks/useAssessments";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/shared/ui/skeletons";
import QuizSessionPanel from "./QuizSessionPanel";
import QuizShell from "./QuizShell";

type ChatMessage = {
  id: number;
  role: "system" | "user" | "assistant";
  text: string;
  grade?: string;
  priority?: number;
  typeLabel?: string;
  score?: number;
  reason?: string;
};

function QuizPanelSkeleton() {
  return (
    <div className="card-surface h-full space-y-4 rounded-lg p-4">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-12 w-full rounded-md" />
    </div>
  );
}

export default function QuizConsole() {
  const router = useRouter();
  const { settings, loading: settingsLoading, getTodayCount, incrementDailyCount } = useUserSettings();
  const { assessmentMap, loading: assessmentsLoading } = useAssessments();
  const { progress, loading: progressLoading } = useUserProgress();

  const currentLevelId = progress?.currentLevelId ?? "junior";
  const userLevelOrder =
    levels.find((l) => l.id === currentLevelId)?.levelOrder ?? 1;
  const trackId = getTrackIdForLevel(currentLevelId);
  const poolKey = quizPoolKey(currentLevelId, trackId);
  const completedTopicIds = new Set(
    Object.entries(assessmentMap)
      .filter(([, a]) => a?.subtopics && Object.values(a.subtopics).some(Boolean))
      .map(([topicId]) => topicId),
  );

  const { questions, loading: questionsLoading } = useQuizQuestions(
    userLevelOrder,
    trackId,
    !progressLoading,
  );
  const questionPool = filterQuizPool(questions, {
    userLevelOrder,
    trackId,
    completedTopicIds,
  });

  function pickWeightedQuestion(pool: Question[]) {
    const weights = pool.map((q) => Math.max(1, 6 - (q.priority ?? 3)));
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  const [selection, setSelection] = useState<QuizSelection | null>(null);
  const question = activeQuizQuestion(selection, poolKey);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [limits, setLimits] = useState("");

  // Questions arrive from a dynamic import after mount, so the initial
  // question must be derived once the progress, assessments and pool are ready.
  useEffect(() => {
    if (progressLoading || assessmentsLoading || questionsLoading) return;
    if (questionPool.length === 0 || question) return;
    const next = pickWeightedQuestion(questionPool);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelection({ key: poolKey, question: next });
    setMessages([
      {
        id: Date.now(),
        role: "system",
        text: next.question,
        grade: next.level,
        priority: next.priority,
        typeLabel: getQuestionTypeLabel(next.type),
      },
    ]);
  }, [
    progressLoading,
    assessmentsLoading,
    questionsLoading,
    questionPool,
    poolKey,
    question,
  ]);

  const savedKey = settings?.groqApiKey;
  const savedLast4 = settings?.groqKeyLast4;
  const limit = settings?.maxDailyQuestions ?? 5;
  const used = getTodayCount();
  const limitReached = !settingsLoading && used >= limit;

  const hasCompletedSubtopic = Object.values(assessmentMap).some((a) =>
    a?.subtopics ? Object.values(a.subtopics).some(Boolean) : false,
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    const maxHeight = (el.parentElement?.parentElement?.clientHeight ?? window.innerHeight) * 0.75;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [input]);

  async function handleSend() {
    if (status !== "idle" || !input.trim() || limitReached || !question) return;
    const userText = input.trim();
    const history = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role as "user" | "assistant", text: m.text }));
    setMessages((prev) => [...prev, { id: Date.now(), role: "user", text: userText }]);
    setInput("");
    setStatus("sending");
    setError(null);
    try {
      const r = await interviewTurn({
        question: question.question,
        rubric: question.rubric,
        history,
        answer: userText,
        apiKey: savedKey || apiKey || undefined,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: r.reply,
          score: r.score,
          reason: r.score !== undefined ? `score: ${r.score}%` : undefined,
        },
      ]);
      setStatus("done");
      setLimits(r.limits);
      await incrementDailyCount();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setStatus("idle");
    }
  }

  function handleNewQuestion() {
    if (questionPool.length === 0) return;
    const next = pickWeightedQuestion(questionPool);
    setSelection({ key: poolKey, question: next });
    setMessages([{ id: Date.now(), role: "system", text: next.question, grade: next.level, priority: next.priority, typeLabel: getQuestionTypeLabel(next.type) }]);
    setInput("");
    setStatus("idle");
    setError(null);
  }

  const scoreClass = (score: number | undefined) =>
    score === undefined
      ? "text-slate-300"
      : score >= 70
        ? "text-green-400"
        : score >= 40
          ? "text-amber-400"
          : "text-red-400";

  const lastAssistant = [...messages]
    .reverse()
    .find((message) => message.role === "assistant");

  if (progressLoading || assessmentsLoading || settingsLoading || questionsLoading) {
    return (
      <QuizShell panel={<QuizPanelSkeleton />}>
        <div className="term-panel m-4 rounded-lg p-8 text-center font-mono text-sm text-slate-400">
          loading...
        </div>
      </QuizShell>
    );
  }

  if (!question && questionPool.length === 0) {
    return (
      <QuizShell panel={<QuizPanelSkeleton />}>
        <div className="term-panel m-4 rounded-lg p-8 text-center font-mono text-sm text-slate-400">
          <p>Для этого трека вопросы готовятся.</p>
          <button
            type="button"
            onClick={() => router.push("/tree/android/junior")}
            className="mt-4 min-h-[32px] cursor-pointer text-blue-600 transition-colors hover:text-blue-500"
          >
            [exit]
          </button>
        </div>
      </QuizShell>
    );
  }

  if (!question) {
    return (
      <QuizShell panel={<QuizPanelSkeleton />}>
        <div className="term-panel m-4 rounded-lg p-8 text-center font-mono text-sm text-slate-400">
          loading...
        </div>
      </QuizShell>
    );
  }

  const sessionPanel = (
    <QuizSessionPanel
      grade={question.level}
      topic={question.topic}
      used={used}
      limit={limit}
      gradeTotal={questions.filter((q) => q.level === question.level).length}
      score={lastAssistant?.score}
      reason={lastAssistant?.reason}
      rubric={question.rubric}
      savedLast4={savedLast4}
      canAskNew={status === "done" && !limitReached}
      onNew={handleNewQuestion}
    />
  );

  if (!hasCompletedSubtopic) {
    return (
      <QuizShell panel={sessionPanel}>
        <div className="term-panel m-4 rounded-lg p-8 text-center font-mono text-sm text-slate-400">
          Нужно пройти хотя бы один урок, чтобы использовать проверку.
        </div>
      </QuizShell>
    );
  }

  return (
    <QuizShell panel={sessionPanel}>
      <div className="flex flex-wrap items-center gap-2 px-4 pt-3 text-[10px] text-slate-500 xl:hidden">
          <button
            type="button"
            onClick={() => router.push("/tree/android/junior")}
            className="min-h-[32px] cursor-pointer text-blue-600 transition-colors hover:text-blue-500"
          >
            [exit]
          </button>
          {status === "done" && !limitReached && (
            <button
              type="button"
              onClick={handleNewQuestion}
              className="min-h-[32px] cursor-pointer text-blue-600 transition-colors hover:text-blue-500"
            >
              [new]
            </button>
          )}
          <span className="rounded border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 text-blue-600">
            {question.level}
          </span>
          <span>{getQuestionTypeLabel(question.type)}</span>
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-amber-600">
            приоритет {question.priority ?? 3}
          </span>
          <span className="min-w-0 flex-1 truncate text-slate-400">
            {question.topic}
          </span>
          {lastAssistant?.score !== undefined && (
            <span className={`font-semibold ${scoreClass(lastAssistant.score)}`}>
              {lastAssistant.score}%
            </span>
          )}
          <span>
            сегодня: {used}/{limit}
          </span>
        </div>
        <div ref={scrollRef} className="flex flex-1 flex-col justify-end space-y-2 overflow-y-auto px-4 py-3">
          {messages.map((m) => (
            <div key={m.id} className="whitespace-pre-wrap break-words">
              {m.role === "system" && (
                <div className="space-y-1">
                  {m.grade && (
                    <span className="mr-2 inline-block align-middle rounded border border-blue-500/40 bg-blue-500/10 px-1.5 py-0.5 font-mono text-xs text-blue-600">
                      {m.grade}
                    </span>
                  )}
                  {m.priority !== undefined && (
                    <span className="mr-2 inline-block align-middle rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 font-mono text-xs text-amber-600">
                      приоритет {m.priority}
                    </span>
                  )}
                  {m.typeLabel && <span>{m.typeLabel}</span>}
                  <span className="text-slate-300">{m.text}</span>
                </div>
              )}
              {m.role === "user" && (
                <span className="text-slate-200">
                  <span className="text-blue-600">&gt; </span>
                  {m.text}
                </span>
              )}
              {m.role === "assistant" && (
                <div className="space-y-1">
                  <span className={`font-semibold ${scoreClass(m.score)}`}>{m.text}</span>
                  {m.reason && <p className="pl-2 text-xs text-slate-400">{m.reason}</p>}
                </div>
              )}
            </div>
          ))}
          {status === "sending" && <div className="text-slate-500">... thinking</div>}
          {limitReached && <div className="text-xs text-red-400">! limit reached: {used}/{limit}</div>}
          {error && <div className="text-xs text-red-400">! {error}</div>}
        </div>

        <div className="mx-4 mb-[max(env(safe-area-inset-bottom),0.75rem)] mt-3 rounded-lg border border-slate-700/70 bg-slate-900/40 p-3 xl:mb-0">
          {savedKey ? (
            <div className="mb-2 text-xs text-slate-500">key: ...{savedLast4}</div>
          ) : (
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="mb-2 w-full min-w-0 rounded-md border border-slate-700/70 bg-transparent px-2 py-1 text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500/40"
              placeholder="groq api key (optional)"
            />
          )}
          <div className="flex min-w-0 items-end gap-2">
            <span className="select-none py-0.5 leading-6 text-blue-600">&gt;</span>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={status !== "idle" || limitReached}
              rows={1}
              className="max-h-[75%] min-w-0 w-full resize-none overflow-x-hidden overflow-y-hidden bg-transparent px-2 py-0.5 leading-6 text-slate-200 focus:outline-none disabled:opacity-60"
              placeholder="ваш ответ"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={status !== "idle" || !input.trim() || limitReached}
              className="min-h-[32px] cursor-pointer px-2 py-0.5 text-blue-600 transition-colors hover:text-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              [send]
            </button>
          </div>
          {limits && (
            <p className="mt-2 break-all text-right text-[10px] text-slate-500">
              {limits}
            </p>
          )}
        </div>
    </QuizShell>
  );
}