import fs from "node:fs";
import path from "node:path";
import { parseStudyDocument } from "../src/features/study/model/parse-study-document.ts";

const root = process.cwd();
const contentDir = path.join(root, "content", "study-materials");
const outDir = path.join(root, "content", "study-blocks");
fs.mkdirSync(outDir, { recursive: true });

let count = 0;
for (const gradeEntry of fs.readdirSync(contentDir, { withFileTypes: true })) {
  if (!gradeEntry.isDirectory()) continue;
  const grade = gradeEntry.name;
  const gradeDir = path.join(contentDir, grade);
  for (const file of fs.readdirSync(gradeDir).filter((f) => f.endsWith(".md")).sort()) {
    const id = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(gradeDir, file), "utf8");
    const doc = parseStudyDocument(raw, { grade });
    if (!doc) throw new Error(`cannot parse ${id}`);
    fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(doc, null, 2) + "\n");
    count++;
  }
}
console.log(`built ${count} study block files -> ${outDir}`);
