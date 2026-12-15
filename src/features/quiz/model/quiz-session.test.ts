import { describe, expect, it } from "vitest";
import type { Question } from "@/data/questions/types";
import { activeQuizQuestion, quizPoolKey } from "./quiz-session";

describe("quiz session selection", () => {
  const juniorQuestion = { id: "junior-1", level: "junior" } as Question;
  const middleQuestion = { id: "middle-1", level: "middle" } as Question;

  it("keys the pool by level and track", () => {
    expect(quizPoolKey("junior", "android")).toBe("junior:android");
    expect(quizPoolKey("kmp-middle", "kmp")).toBe("kmp-middle:kmp");
  });

  it("does not reuse a question selected for another level or track", () => {
    const selection = { key: quizPoolKey("junior", "android"), question: juniorQuestion };

    expect(activeQuizQuestion(selection, quizPoolKey("middle", "android"))).toBeNull();
    expect(activeQuizQuestion(selection, quizPoolKey("junior", "kmp"))).toBeNull();
  });

  it("returns the selected question for the active pool", () => {
    const key = quizPoolKey("middle", "android");
    const selection = { key, question: middleQuestion };

    expect(activeQuizQuestion(selection, key)).toEqual(middleQuestion);
    expect(activeQuizQuestion(null, key)).toBeNull();
  });
});
