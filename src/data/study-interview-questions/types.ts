export type StudyInterviewGrade = "junior" | "middle" | "senior";

export interface StudyInterviewQuestion {
  question: string;
  /** Empty until authored: the v1.3.0 curriculum ships questions only. */
  answer: string;
  rubric?: string;
  priority?: number;
}

export interface StudyInterviewTopic {
  grade: StudyInterviewGrade;
  skillId: string;
  topic: string;
  questions: StudyInterviewQuestion[];
}
