import fs from "node:fs";
import path from "node:path";

export const CURRICULUM_FILE = "content/curriculum/v1.3.0.json";

export interface CurriculumQuestion {
  id: string;
  text: string;
  type: string;
  tags: string[];
}

export interface CurriculumThemeNode {
  id: string;
  name: string;
  depth_range: { min: number; max: number };
  required_for_grade_progression?: boolean;
  required_for_track_progression?: boolean;
  questions: CurriculumQuestion[];
}

export interface CurriculumGrade {
  id: string;
  name: string;
  level?: number;
  themes: CurriculumThemeNode[];
}

export interface CurriculumTrackLevel {
  grade?: string;
  level?: string | number;
  themes: CurriculumThemeNode[];
}

export interface CurriculumTrack {
  id: string;
  name: string;
  levels: CurriculumTrackLevel[];
}

export interface CurriculumFile {
  schema_version: string;
  depth_scale?: Record<string, string>;
  grades: CurriculumGrade[];
  specialization_tracks: CurriculumTrack[];
}

/** Node-only reader (scripts and tests); never import from client code. */
export function readCurriculum(): CurriculumFile {
  const file = path.join(process.cwd(), CURRICULUM_FILE);
  return JSON.parse(fs.readFileSync(file, "utf8")) as CurriculumFile;
}
