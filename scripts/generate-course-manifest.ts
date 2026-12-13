import fs from "node:fs";
import path from "node:path";
import { tracks } from "../src/data/tracks";
import { levels } from "../src/data/levels";
import { modules } from "../src/data/modules";
import { topics } from "../src/data/topics";

const manifest = {
  schemaVersion: 1,
  tracks,
  levels: levels.map((l) => ({ id: l.id, slug: l.slug, levelOrder: l.levelOrder })),
  modules: modules.map((m) => ({
    id: m.id,
    levelId: m.levelId,
    title: m.title,
    order: m.order,
    materialId: m.materialId ?? null,
    materialMissing: !m.materialId,
  })),
  topics: topics.map((t) => ({
    id: t.id,
    moduleId: t.moduleId,
    title: t.title,
    order: t.order,
    difficulty: t.difficulty,
    requiredForLevelUp: t.requiredForLevelUp,
    lessons: t.lessons,
  })),
};

const out = path.join(process.cwd(), "content/course.manifest.json");
fs.writeFileSync(out, JSON.stringify(manifest, null, 2) + "\n");
console.log(`wrote ${out} (${manifest.modules.length} modules, ${manifest.topics.length} topics)`);
