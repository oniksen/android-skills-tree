import { describe, expect, it, vi } from "vitest";
import type { QuizQuestion, QuizGrade } from "@/data/quiz-questions/types";

function question(grade: QuizGrade, id: string): QuizQuestion {
  return { id, grade, skillId: "skill", topic: "topic", question: "q", rubric: "r" };
}

vi.mock("@/data/quiz-questions/junior", () => ({
  juniorQuizQuestions: [question("junior", "junior-1")],
}));
vi.mock("@/data/quiz-questions/middle", () => ({
  middleQuizQuestions: [question("middle", "middle-1")],
}));
vi.mock("@/data/quiz-questions/strong-middle", () => ({
  strongMiddleQuizQuestions: [question("strong-middle", "sm-1")],
}));
vi.mock("@/data/quiz-questions/senior", () => ({
  seniorQuizQuestions: [question("senior", "senior-1")],
}));
vi.mock("@/data/quiz-questions/from-study", () => ({
  studyInterviewQuizQuestions: [question("junior", "interview-1")],
}));

import { loadQuizQuestions } from "./quiz-question-loader";

describe("loadQuizQuestions", () => {
  it("junior: загружает только junior и вопросы из учебных материалов", async () => {
    const loaded = await loadQuizQuestions(1);
    expect(loaded.map((q) => q.id).sort()).toEqual(["interview-1", "junior-1"]);
  });

  it("middle: добавляет middle, но не более старные грейды", async () => {
    const loaded = await loadQuizQuestions(2);
    expect(loaded.map((q) => q.id).sort()).toEqual([
      "interview-1",
      "junior-1",
      "middle-1",
    ]);
  });

  it("senior: загружает все грейды", async () => {
    const loaded = await loadQuizQuestions(4);
    expect(loaded.map((q) => q.id).sort()).toEqual([
      "interview-1",
      "junior-1",
      "middle-1",
      "senior-1",
      "sm-1",
    ]);
  });
});
