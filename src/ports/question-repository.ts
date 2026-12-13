import type { CourseQuestion } from "@/core/domain/course/types";

export interface QuestionRepository {
  getByTopic(topicId: string): CourseQuestion[];
}
