import fs from "node:fs";
import path from "node:path";
import type { StudyDocument } from "./parse-study-document";

/**
 * Loads a precompiled study document (`content/study-blocks/<id>.json`).
 * Server/build-time only: reads from the filesystem.
 */
export async function loadStudyBlocks(materialId: string): Promise<StudyDocument | null> {
  const file = path.join(process.cwd(), "content", "study-blocks", `${materialId}.json`);
  try {
    return JSON.parse(await fs.promises.readFile(file, "utf8")) as StudyDocument;
  } catch {
    return null;
  }
}
