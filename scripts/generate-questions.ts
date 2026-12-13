import fs from "node:fs";
import path from "node:path";
import { readCurriculum } from "../src/data/curriculum-source";
import type { CurriculumFile, CurriculumThemeNode } from "../src/data/curriculum-source";
import { getTopicById } from "../src/data/topics";
import { getCurriculumNodeById } from "../src/data/curriculum-nodes";
import type { Question, QuestionType } from "../src/data/questions/types";

export interface BindingNode {
  id: string;
  topicIds: string[];
}

export interface BindingQuestion {
  id: string;
  tags: string[];
}

/**
 * Binds one curriculum question to exactly one topic of its node.
 * Candidates are the node's topics reached through the question's tags.
 * An explicit per-question override wins; 0 or >1 candidates is an error.
 */
export function bindQuestions({
  node,
  question,
  tagToTopic,
  overrides,
}: {
  node: BindingNode;
  question: BindingQuestion;
  tagToTopic: Record<string, string>;
  overrides: Record<string, string>;
}): string {
  const override = overrides[question.id];
  if (override) {
    if (!node.topicIds.includes(override)) {
      throw new Error(`override ${question.id} -> ${override} is outside node ${node.id}`);
    }
    return override;
  }
  const candidates = new Set<string>();
  for (const tag of question.tags) {
    const topicId = tagToTopic[tag];
    if (topicId && node.topicIds.includes(topicId)) candidates.add(topicId);
  }
  if (candidates.size === 1) return [...candidates][0];
  if (candidates.size === 0) throw new Error(`unmatched ${question.id}`);
  throw new Error(`ambiguous ${question.id}: ${[...candidates].sort().join(", ")}`);
}

interface BindingsFile {
  tagToTopic: Record<string, string>;
  questionOverrides: Record<string, string>;
}

const QUESTION_TYPES: QuestionType[] = [
  "concept",
  "comparison",
  "code_analysis",
  "implementation",
  "debugging",
  "design",
  "tradeoff",
  "scenario",
  "system_design",
  "practical",
  "experience",
];

function buildQuestions(
  curriculum: CurriculumFile,
  bindings: BindingsFile,
  report: string[],
): Question[] {
  const questions: Question[] = [];
  const emit = (
    theme: CurriculumThemeNode,
    level: string,
    trackId: string,
  ) => {
    const node = getCurriculumNodeById(theme.id);
    if (!node) throw new Error(`node ${theme.id} missing from curriculum-nodes`);
    const depth = theme.depth_range.max;
    const depthText = curriculum.depth_scale?.[String(depth)];
    if (!depthText) throw new Error(`no depth_scale[${depth}] for ${theme.id}`);
    for (const q of theme.questions) {
      let topicId: string;
      try {
        topicId = bindQuestions({
          node: { id: node.id, topicIds: node.topicIds },
          question: q,
          tagToTopic: bindings.tagToTopic,
          overrides: bindings.questionOverrides,
        });
      } catch (err) {
        report.push(`${(err as Error).message} tags=[${q.tags.join(",")}] text=${q.text}`);
        continue;
      }
      const topic = getTopicById(topicId)!;
      const type = q.type as QuestionType;
      if (!QUESTION_TYPES.includes(type)) throw new Error(`bad type ${type} in ${q.id}`);
      questions.push({
        id: q.id,
        curriculumNodeId: theme.id,
        trackId,
        level,
        moduleId: topic.moduleId,
        topicId,
        topic: topic.title,
        question: q.text.trim(),
        answer: "",
        rubric: `${depthText} Формат ответа: ${type}.`,
        type,
        tags: [...q.tags],
        depth,
        difficulty: topic.difficulty,
        priority: depth,
        source: "curriculum",
        schemaVersion: 1,
      });
    }
  };
  for (const grade of curriculum.grades)
    for (const theme of grade.themes) emit(theme, grade.id, "android");
  for (const track of curriculum.specialization_tracks)
    for (const level of track.levels)
      for (const theme of level.themes)
        emit(theme, (level.grade as string) ?? String(level.level), track.id);
  return questions;
}

export function main(): void {
  const curriculum = readCurriculum();
  const bindings = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "content/curriculum/topic-bindings.json"), "utf8"),
  ) as BindingsFile;
  const report: string[] = [];
  const questions = buildQuestions(curriculum, bindings, report);

  // Topic coverage is enforced by src/data/questions.test.ts (with an
  // explicit waiver list for topics no question semantically fits);
  // the generator only fails on questions it cannot bind.
  if (report.length > 0) {
    console.error(`question binding problems (${report.length}):`);
    for (const line of report) console.error("  " + line);
    process.exit(1);
  }

  const byLevel = new Map<string, Question[]>();
  for (const q of questions) {
    if (!byLevel.has(q.level)) byLevel.set(q.level, []);
    byLevel.get(q.level)!.push(q);
  }
  const dir = path.join(process.cwd(), "src/data/questions");
  fs.mkdirSync(dir, { recursive: true });
  for (const level of ["junior", "middle", "senior"]) {
    const list = byLevel.get(level) ?? [];
    const body = list.map((q) => "  " + JSON.stringify(q) + ",").join("\n");
    fs.writeFileSync(
      path.join(dir, `${level}.ts`),
      `// Auto-generated by scripts/generate-questions.ts — do not edit.\nimport type { Question } from "./types";\n\nexport const ${level}Questions: Question[] = [\n${body}\n];\n`,
    );
  }
  console.log(`generated ${questions.length} questions -> src/data/questions/`);
}

if (process.argv[1] && /generate-questions\.ts$/.test(process.argv[1].replace(/\\/g, "/"))) {
  main();
}
