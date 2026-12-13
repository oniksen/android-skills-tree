# Архитектура курса v2 — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Привести модель курса к `Track → Level → Module → Topic → Lesson`, вернуть связь «модуль → Markdown-материал → страница», свести вопросы в один банк из curriculum JSON v1.3.0 и подготовить данные к KMP offline.

**Architecture:** Слой данных переименовывается с deprecated-алиасами (`Category→Module`, `Skill→Topic`), при этом строковые id не меняются. Материал подключается через явное `Module.materialId` и серверный роут; якоря секций выводятся из Markdown при генерации. Вопросы генерируются из `content/curriculum/v1.3.0.json` с авторской таблицей привязки `tag → topicId`, проверяемой тестами. Курс дополнительно экспортируется в `content/course.manifest.json`.

**Tech Stack:** Next.js 16 (App Router, server components), React 19, TypeScript, Vitest, Node-скрипты генерации, Tailwind v4, Groq server actions (без изменений).

**Spec:** `docs/superpowers/specs/2026-12-13-course-architecture-v2.md`

**Ветка:** текущая `feat/course-v1.3-adaptation`. Новая ветка не создаётся: это продолжение уже начатой переделки под curriculum v1.3 (`0330bbb`).

**Уточнения спецификации (приняты при планировании, поведение не меняется):**

1. `modules.ts` и `topics/*` остаются авторскими файлами: в JSON нет модулей, а привязка тегов к Topic авторская. Генератор выпускает `curriculum-nodes.ts`, `questions/*`, `course.manifest.json` и индекс секций материалов; инварианты тестами держат их согласованными с JSON.
2. `AssessmentData.subtopics` (`src/types/index.ts`) не переименовывается: это persisted-контракт Firestore. `Topic.lessons` — источник галочек, ключом в `subtopics` остаётся текст урока. Переименование — только вместе со `STATE_SCHEMA_VERSION = 3`, вне этого плана.
3. `Topic.sectionAnchor` не хранится в данных: якорь выводится из материала (`resolveTopicAnchor(materialId, topicOrder)`), единственный источник — Markdown.
4. Роуты плоские: `/tree/[track]/[level]/topic/[topicId]` (модуль вычисляется из topic), чтобы 308-редиректы не требовали поиска по данным.

## Global Constraints

- Строковые id курса (`junior-osnovy`, `junior-osnovy-perem`) и тексты уроков не меняются: это ключи в `users/{uid}/state/current` и метаданных достижений.
- `AssessmentData.subtopics` остаётся именем поля в Firestore; ключи — тексты уроков как есть.
- `study-materials.generated.ts` (~1 МБ) читается только на сервере через `fetchStudyMaterial`; импорт в клиентский компонент запрещён.
- Формулировки вопросов из v1.3.0 (`question.text`) не редактируются; допустима только нормализация полей.
- Перед любым новым Next API — прочитать `node_modules/next/dist/docs/`.
- Страницы под `(app)` остаются статическими/SSG: без `cookies()`/`headers()` в page-компонентах.
- Коммиты — conventional commits, субъект описывает пользовательское изменение.
- Проверка каждой задачи: `npm run lint`, `npm run typecheck`, `npm test` (Node 24.19).

## Review Focus

1. Модуль без материала (44 из 54): страница `/study` показывает заглушку и список Topic, а не 404 и не пустой экран.
2. Topic, для которого в материале не нашлось секции: ссылка ведёт на начало материала, а не на несуществующий якорь.
3. Квиз на треке, где нет вопросов своего уровня: показывается сообщение и фолбэк-пул, экран не остаётся пустым.
4. Прогресс, сохранённый до переименования (`subtopics` с текстовыми ключами): галочки читаются и записываются без потери.
5. Вопрос без `topicId` после привязки (`unmatched`): генератор падает с ошибкой, а не публикует банк с пустой привязкой.

---

### Task 1: Curriculum JSON в репозитории

**Files:**
- Create: `content/curriculum/v1.3.0.json` (перенос из корня `android_kotlin_interview_roadmap_v1.3.0_tagged.json`)
- Create: `content/curriculum/README.md`
- Delete: `android_kotlin_interview_roadmap_v1.3.0_tagged.json`
- Test: `src/data/curriculum-source.test.ts`

**Interfaces:**
- Consumes: —
- Produces: `CURRICULUM_FILE = "content/curriculum/v1.3.0.json"`, экспорт `readCurriculum(): CurriculumFile` из `src/data/curriculum-source.ts` (только для Node-окружения: скрипты и тесты).

- [x] **Step 1: Write the failing test**

```ts
import { readCurriculum } from "./curriculum-source";

it("ships the v1.3.0 curriculum with 756 unique questions", () => {
  const c = readCurriculum();
  expect(c.schema_version).toBe("1.3.0");
  expect(c.grades.map((g) => g.id)).toEqual(["junior", "middle", "senior"]);
  expect(c.grades.map((g) => g.themes.reduce((n, t) => n + t.questions.length, 0)))
    .toEqual([193, 278, 169]);
  const trackQuestions = c.specialization_tracks.flatMap((tr) =>
    tr.levels.flatMap((l) => l.themes.flatMap((t) => t.questions)),
  );
  expect(trackQuestions).toHaveLength(116);
  const ids = [...c.grades.flatMap((g) => g.themes.flatMap((t) => t.questions)), ...trackQuestions].map((q) => q.id);
  expect(new Set(ids).size).toBe(756);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/curriculum-source.test.ts`
Expected: FAIL — `Cannot find module './curriculum-source'`.

- [x] **Step 3: Move the file and implement the reader**

Перенести JSON в `content/curriculum/v1.3.0.json` (`git mv`), удалить копию в корне. `src/data/curriculum-source.ts`: тип `CurriculumFile` с полями `schema_version`, `grades[]`, `specialization_tracks[]` (только используемые поля: `id`, `name`, `level`, `themes[].id/name/depth_range/required_for_grade_progression/required_for_track_progression/questions[]`), функция читает файл через `node:fs` относительно `process.cwd()`. `content/curriculum/README.md`: файл read-only, правится только новой версией курса, всё производное генерируется.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/curriculum-source.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add content/curriculum src/data/curriculum-source.ts src/data/curriculum-source.test.ts
git commit -m "chore: ship curriculum v1.3.0 json as the course source of truth"
```

---

### Task 2: Track вместо Direction

**Files:**
- Create: `src/data/tracks.ts`, `src/data/tracks.test.ts`
- Modify: `src/data/directions.ts` (становится deprecated-алиасом), `src/data/index.ts`

**Interfaces:**
- Consumes: —
- Produces: `interface Track { id: string; name: string; description: string }`, `tracks: Track[]`, `getTrackById(id: string): Track | undefined`, `DEFAULT_TRACK_ID = "android"`.

- [x] **Step 1: Write the failing test**

```ts
import { tracks, getTrackById, DEFAULT_TRACK_ID } from "./tracks";
import { directions } from "./directions";

it("keeps the six track ids and the android default", () => {
  expect(tracks.map((t) => t.id)).toEqual([
    "android", "kmp", "form_factors", "graphics", "hardware", "enterprise",
  ]);
  expect(DEFAULT_TRACK_ID).toBe("android");
  expect(getTrackById("graphics")?.name).toBeTruthy();
  expect(directions).toBe(tracks);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/tracks.test.ts`
Expected: FAIL — `Cannot find module './tracks'`.

- [x] **Step 3: Move the data and keep the alias**

Перенести содержимое `directions.ts` в `tracks.ts`, переименовать тип `Direction → Track`. В `directions.ts` оставить `export { tracks as directions, getTrackById as getDirectionById, DEFAULT_TRACK_ID as DEFAULT_DIRECTION_ID } from "./tracks"; export type { Track as Direction } from "./tracks";` с комментарием `@deprecated`. В `src/data/index.ts` добавить новые экспорты, старые сохранить.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/tracks.test.ts src/data/directions.test.ts`
Expected: PASS (старый тест направлений продолжает проходить через алиас).

- [x] **Step 5: Commit**

```bash
git add src/data/tracks.ts src/data/tracks.test.ts src/data/directions.ts src/data/directions.test.ts src/data/index.ts
git commit -m "refactor: name learning directions tracks"
```

---

### Task 3: Module вместо Category

**Files:**
- Create: `src/data/modules.ts`, `src/data/modules.test.ts`
- Modify: `src/data/categories.ts`, `src/data/index.ts`

**Interfaces:**
- Consumes: `levels` (`src/data/levels.ts`).
- Produces: `interface Module { id: string; levelId: string; title: string; order: number; materialId?: string }`, `modules: Module[]`, `getModulesByLevelId(levelId: string): Module[]`, `getModuleById(id: string): Module | undefined`.

- [x] **Step 1: Write the failing test**

```ts
import { modules, getModulesByLevelId, getModuleById } from "./modules";
import { categories } from "./categories";
import { levels } from "./levels";

it("keeps every module id and orders modules inside a level", () => {
  expect(modules).toHaveLength(54);
  expect(new Set(modules.map((m) => m.id)).size).toBe(54);
  expect(getModulesByLevelId("junior")).toHaveLength(10);
  expect(getModulesByLevelId("junior")[0].id).toBe("junior-osnovy");
  expect(modules.every((m) => levels.some((l) => l.id === m.levelId))).toBe(true);
  expect(categories.map((c) => c.id)).toEqual(modules.map((m) => m.id));
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/modules.test.ts`
Expected: FAIL — `Cannot find module './modules'`.

- [x] **Step 3: Rename the type and fields**

`modules.ts`: `Category → Module`, `name → title`, `sortOrder → order`, добавить `materialId?: string` (пока пусто). `getModulesByLevelId` сортирует по `order`. `categories.ts` — deprecated-алиас (`categories`, `getCategoryById`, `getCategoriesByLevelId`, тип `Category`). `src/data/index.ts` — новые экспорты.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/modules.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/data/modules.ts src/data/modules.test.ts src/data/categories.ts src/data/index.ts
git commit -m "refactor: name course sections modules"
```

---

### Task 4: Topic вместо Skill, Lesson вместо subtopic

**Files:**
- Create: `src/data/topics/types.ts`, `src/data/topics/index.ts`, `src/data/topics/{junior,middle,senior,curriculum-gaps,kmp,graphics,hardware,enterprise,form_factors}.ts`, `src/data/topics.test.ts`
- Modify: `src/data/skills/*` (deprecated-алиас), `src/data/index.ts`
- Delete: `src/data/skills.test.ts` (переносится в `src/data/topics.test.ts`)

**Interfaces:**
- Consumes: `modules`, `levels`, `tracks`.
- Produces: `interface Topic { id: string; moduleId: string; title: string; description: string; lessons: string[]; difficulty: Difficulty; order: number; requiredForLevelUp: boolean }`, `topics: Topic[]`, `getTopicsByModuleId(moduleId: string): Topic[]`, `getTopicById(id: string): Topic | undefined`, `getTopicsByLevelId(levelId: string): Topic[]`, `getTopicsByTrackId(trackId: string): Topic[]`.

- [x] **Step 1: Write the failing test**

```ts
import { topics, getTopicsByModuleId, getTopicById } from "./topics";
import { modules } from "./modules";
import { skills } from "./skills";

it("keeps topic ids, preserves lesson text and the persisted progress contract", () => {
  expect(topics.length).toBe(skills.length);
  expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
  expect(topics.every((t) => modules.some((m) => m.id === t.moduleId))).toBe(true);
  expect(modules.every((m) => getTopicsByModuleId(m.id).length > 0)).toBe(true);
  expect(getTopicById("junior-osnovy-perem")?.lessons).toContain("val vs var");
  // тексты уроков — ключи в AssessmentData.subtopics, поэтому они неизменны
  const before = new Map(skills.map((s) => [s.id, s.subtopics]));
  for (const topic of topics) expect(topic.lessons).toEqual(before.get(topic.id));
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/topics.test.ts`
Expected: FAIL — `Cannot find module './topics'`.

- [x] **Step 3: Move files and rename fields**

Перенести `src/data/skills/*` в `src/data/topics/*` (`git mv`), заменить `Skill → Topic`, `categoryId → moduleId`, `name → title`, `subtopics → lessons`, `sortOrder → order`. Логику `getSkillsByLevelId`/`getSkillsByDirectionId` переписать на `modules` + `levels`. Перенести инварианты из `skills.test.ts` (обязательное покрытие ≥30% на грейд и ≥1 обязательный Topic на модуль). `src/data/skills/index.ts` и `skills/types.ts` — deprecated-алиасы.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/topics.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A src/data/topics src/data/topics.test.ts src/data/skills src/data/skills.test.ts src/data/index.ts
git commit -m "refactor: call skills topics and subtopics lessons"
```

---

### Task 5: CurriculumNode вместо CurriculumTheme

**Files:**
- Create: `src/data/curriculum-nodes.ts`, `src/data/curriculum-nodes.test.ts`
- Modify: `src/data/themes.ts`, `src/data/curriculum-map.ts`, `src/data/index.ts`

**Interfaces:**
- Consumes: `topics`.
- Produces: `interface CurriculumNode { id: string; title: string; levelId: string; trackId: string; topicIds: string[]; requiredForGradeProgression: boolean; depthMax: number }`, `curriculumNodes: CurriculumNode[]`, `getCurriculumNodeById(id)`, `getCurriculumNodesByTopicId(topicId: string): CurriculumNode[]`.

- [x] **Step 1: Write the failing test**

```ts
import { curriculumNodes, getCurriculumNodesByTopicId } from "./curriculum-nodes";
import { topics } from "./topics";

it("maps every topic to exactly one curriculum node", () => {
  expect(curriculumNodes.length).toBe(56);
  const nodeIds = new Set(curriculumNodes.map((n) => n.id));
  expect(nodeIds.has("junior.cs_oop")).toBe(true);
  for (const node of curriculumNodes)
    for (const id of node.topicIds)
      expect(topics.some((t) => t.id === id)).toBe(true);
  for (const topic of topics)
    expect(getCurriculumNodesByTopicId(topic.id).length).toBeGreaterThanOrEqual(1);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/curriculum-nodes.test.ts`
Expected: FAIL — `Cannot find module './curriculum-nodes'`.

- [x] **Step 3: Rename the model**

`themes.ts → curriculum-nodes.ts`: `CurriculumTheme → CurriculumNode`, `name → title`, `grade → levelId`, `directionId → trackId`, `skillIds → topicIds`. `curriculum-map.ts` работает с `topicIds`. `themes.ts` остаётся deprecated-алиасом.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/curriculum-nodes.test.ts src/data/curriculum-map.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/data/curriculum-nodes.ts src/data/curriculum-nodes.test.ts src/data/themes.ts src/data/curriculum-map.ts src/data/index.ts
git commit -m "refactor: rename curriculum themes to curriculum nodes"
```

---

### Task 6: Реестр данных курса и манифест

**Files:**
- Create: `scripts/generate-course-manifest.ts`, `content/course.manifest.json`, `src/data/course-manifest.test.ts`
- Modify: `package.json` (`"generate:course": "tsx scripts/generate-course-manifest.ts"`, добавить в `prebuild`, devDependency `tsx`)

**Interfaces:**
- Consumes: `tracks`, `levels`, `modules`, `topics`, `modules[].materialId` (появится в Task 8).
- Produces: `content/course.manifest.json` формы
  `{ schemaVersion: 1, tracks: Track[], levels: { id, slug, levelOrder }[], modules: { id, levelId, title, order, materialId: string | null, materialMissing: boolean }[], topics: { id, moduleId, title, order, difficulty, requiredForLevelUp, lessons: string[] }[] }`.

- [x] **Step 1: Write the failing test**

```ts
import manifest from "../../content/course.manifest.json";
import { modules } from "./modules";
import { topics } from "./topics";

it("manifest mirrors the app catalog", () => {
  expect(manifest.schemaVersion).toBe(1);
  expect(manifest.modules).toHaveLength(modules.length);
  expect(manifest.topics).toHaveLength(topics.length);
  expect(manifest.modules.filter((m) => m.materialMissing))
    .toHaveLength(modules.filter((m) => !m.materialId).length);
  expect(manifest.topics.map((t) => t.id)).toEqual(topics.map((t) => t.id));
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/course-manifest.test.ts`
Expected: FAIL — не удаётся импортировать `content/course.manifest.json`.

- [x] **Step 3: Implement the generator**

Скрипт на TypeScript, запускается `tsx` (добавить в devDependencies: `npm i -D tsx`), потому что данные `src/data` используют импорты без расширений и алиасы — штатный Node-стриппинг их не разрешает. Импортирует `../src/data/index.ts`, пишет JSON с отступом 2, порядок ключей фиксирован. `materialMissing = !materialId`. На этом шаге модулей без материала 54; после Task 10 манифест перегенерируется и их станет 44.

- [x] **Step 4: Run test to verify it passes**

Run: `npm run generate:course && npx vitest run src/data/course-manifest.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add scripts/generate-course-manifest.ts content/course.manifest.json src/data/course-manifest.test.ts package.json package-lock.json
git commit -m "feat: export the course catalog as a portable manifest"
```

---

### Task 7: Чистка материалов и правила формата

**Files:**
- Modify: `content/study-materials/junior/*.md` (10 файлов), `STUDY_MATERIALS_FORMATTING.txt`
- Test: `src/features/study/study-material-anchors.test.ts` (расширить)

**Interfaces:**
- Consumes: `STUDY_MATERIALS` (реестр), `getTopicsByModuleId`.
- Produces: контент-инвариант «один H1, `H2`-секции = Topics + 2 служебные».

- [x] **Step 1: Write the failing test**

```ts
const SERVICE = /^(итогов|источник|проект)/i;
// Контракт привязки: число Topic в модуле. Меняется только вместе с данными курса.
const TOPIC_SECTIONS: Record<string, number> = {
  "android-basics": 16, "architecture-basics": 9, "asynchronous-basics": 7,
  "data-and-storage-basics": 8, "kotlin-basics": 13, "navigaciya-i-komponenty": 5,
  "osnovy-programmirovaniya-kotlin": 9, "testing-basics": 3, "tools-basics": 5, "ui-basics": 11,
};

it("every junior material has one H1 and one H2 per topic", () => {
  for (const material of Object.values(STUDY_MATERIALS)) {
    const doc = parseStudyDocument(material.content, { grade: material.grade });
    const topicSections = doc.sections.filter(
      (s) => !SERVICE.test(s.title.replace(/\{#[^}]+\}/, "").trim()),
    );
    expect(topicSections, material.id).toHaveLength(TOPIC_SECTIONS[material.id]);
    expect(doc.sections.every((s) => !/^\s*###\s*Вопросы на собеседовании/m.test(s.title))).toBe(true);
  }
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/study/study-material-anchors.test.ts`
Expected: FAIL — `kotlin-basics` даёт 16 «тематических» секций при 13 Topic.

- [x] **Step 3: Clean the content**

Удалить 86 строк `### Вопросы на собеседовании` (и пустые строки после них). В `kotlin-basics.md` заменить `# N.` на `## N.`, `## N.M.` на `### N.M.` (порядок: сначала `###`, потом `##`, чтобы не сдвинуть дважды), добавить метаданные как в остальных файлах. В `STUDY_MATERIALS_FORMATTING.txt` убрать `studyMaterial`/`:::qa`, добавить правило «ровно один H1; `H2` = Topic модуля + служебные секции „Итоговая самопроверка“ и „Источники“».

- [x] **Step 4: Run tests and regenerate goldens**

Run: `npm run study:golden && npx vitest run src/features/study`
Expected: PASS; диф golden — только удалённые пустые подзаголовки и переуровненные заголовки `kotlin-basics`.

- [x] **Step 5: Commit**

```bash
git add content/study-materials STUDY_MATERIALS_FORMATTING.txt src/features/study
git commit -m "fix: remove empty interview headings and normalize kotlin material structure"
```

---

### Task 8: Удаление мёртвого `:::qa`

**Files:**
- Modify: `src/features/study/model/parse-study-document.ts`, `src/features/study/model/study-blocks.ts`, `src/features/study/components/study-block-renderer.tsx`, `src/app/globals.css`
- Delete: `src/features/study/components/StudyQa.tsx`, `src/features/study/components/StudyQa.test.tsx` (если есть)
- Test: `src/features/study/model/parse-study-document.test.ts` (обновить), `study-blocks.test.ts`

**Interfaces:**
- Consumes: — 
- Produces: `StudySectionBlock` без варианта `qa`; `:::qa` в материале рендерится как обычный Markdown (opener сохраняется как текст).

- [x] **Step 1: Write the failing test**

```ts
it("no longer parses :::qa into a typed block", () => {
  const doc = parseStudyDocument("# T\n\n## S\n\n:::qa\n- **Q?** — A\n:::\n");
  expect(doc.sections[0].blocks.some((b) => b.type === "qa")).toBe(false);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/study/model/parse-study-document.test.ts`
Expected: FAIL — блок типа `qa` всё ещё создаётся.

- [x] **Step 3: Remove the branch**

Удалить `qa` из `StudySectionBlock`, `StudyQaItem`, `QA_OPEN`/`QA_ITEM`, соответствующий участок парсера, запись в `STUDY_BLOCK`/`STUDY_BLOCK_MAP`, ветку в `STUDY_BLOCK_RENDERERS`, компонент `StudyQa.tsx`, стили `study-qa*` в `globals.css` и тесты блока.

- [x] **Step 4: Run tests and regenerate goldens**

Run: `npm run study:golden && npx vitest run src/features/study`
Expected: PASS; в golden нет `study-qa`.

- [x] **Step 5: Commit**

```bash
git add -A src/features/study src/app/globals.css
git commit -m "refactor: drop the unused qa study block"
```

---

### Task 9: Индекс секций материала и якоря Topic

**Files:**
- Create: `scripts/generate-study-sections.mjs`, `src/features/study/study-material-sections.generated.ts`, `src/features/study/model/topic-anchor.ts`, `src/features/study/model/topic-anchor.test.ts`
- Modify: `scripts/generate-study-materials-registry.mjs` (вызывать генератор секций), `package.json` (`generate:materials` запускает оба)

**Interfaces:**
- Consumes: `content/study-materials/**/*.md`.
- Produces: `STUDY_MATERIAL_SECTIONS: Record<materialId, { title: string; anchor: string; isService: boolean }[]>`;
  `resolveTopicAnchor(materialId: string, topicOrder: number): string | undefined`;
  `resolveTopicSectionTitle(materialId: string, topicOrder: number): string | undefined`.

- [x] **Step 1: Write the failing test**

```ts
import { resolveTopicAnchor } from "./topic-anchor";

it("resolves the anchor of the nth non-service section", () => {
  expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 1)).toBe("peremennye");
  expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 9)).toBe("osnovy-algoritmov");
  expect(resolveTopicAnchor("missing-material", 1)).toBeUndefined();
  expect(resolveTopicAnchor("osnovy-programmirovaniya-kotlin", 99)).toBeUndefined();
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/study/model/topic-anchor.test.ts`
Expected: FAIL — нет модуля `./topic-anchor`.

- [x] **Step 3: Implement the section index and resolver**

Генератор читает Markdown, берёт только `H2`, извлекает `{#anchor}` и текст без якоря; `isService = /^(итогов|источник|проект)/i.test(title)`. Пишет `study-material-sections.generated.ts` с заголовком «auto-generated, do not edit». `resolveTopicAnchor` берёт `sections.filter((s) => !s.isService)[topicOrder - 1]?.anchor`.

- [x] **Step 4: Run test to verify it passes**

Run: `npm run generate:materials && npx vitest run src/features/study/model/topic-anchor.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add scripts/generate-study-sections.mjs scripts/generate-study-materials-registry.mjs src/features/study package.json
git commit -m "feat: index study material sections and resolve topic anchors"
```

---

### Task 10: `Module.materialId` и целостность привязки

**Files:**
- Modify: `src/data/modules.ts` (заполнить `materialId` у 10 junior-модулей)
- Create: `src/data/materials.test.ts`

**Interfaces:**
- Consumes: `fetchStudyMaterial`, `resolveTopicAnchor`, `getTopicsByModuleId`.
- Produces: `materialId` у модулей: `junior-osnovy→osnovy-programmirovaniya-kotlin`, `junior-kotlin→kotlin-basics`, `junior-android→android-basics`, `junior-ui→ui-basics`, `junior-data→data-and-storage-basics`, `junior-async→asynchronous-basics`, `junior-arch→architecture-basics`, `junior-nav→navigaciya-i-komponenty`, `junior-test→testing-basics`, `junior-tools→tools-basics`.

- [x] **Step 1: Write the failing test**

```ts
it("binds every module material to its level and topics", async () => {
  const withMaterial = modules.filter((m) => m.materialId);
  expect(withMaterial).toHaveLength(10);
  expect(new Set(withMaterial.map((m) => m.materialId)).size).toBe(10);
  for (const module of withMaterial) {
    const material = await fetchStudyMaterial(module.materialId!);
    expect(material?.grade).toBe(module.levelId);
    const topics = getTopicsByModuleId(module.id);
    for (const topic of topics) {
      const anchor = resolveTopicAnchor(module.materialId!, topic.order);
      expect(anchor, `${topic.id} has no section`).toBeTruthy();
      expect(resolveTopicSectionTitle(module.materialId!, topic.order)).toContain(
        topic.title.replace(/^[\d.\s]+/, ""),
      );
    }
  }
  expect(modules.filter((m) => !m.materialId)).toHaveLength(44);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/materials.test.ts`
Expected: FAIL — `withMaterial` пуст.

- [x] **Step 3: Fill the mapping**

Добавить `materialId` ровно по таблице выше. Никакой конвенции имён файлов не вводить. Затем `npm run generate:course`, чтобы манифест увидел 44 модуля без материала.

- [x] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/materials.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/data/modules.ts src/data/materials.test.ts
git commit -m "feat: bind junior modules to their study materials"
```

---

### Task 11: Study-страницы модуля и темы

**Files:**
- Create: `src/features/study/model/study-page-data.ts`, `src/features/study/model/study-page-data.test.ts`, `src/features/study/components/StudyMaterialMissing.tsx`
- Modify: `src/app/(app)/tree/[direction]/[grade]/category/[categoryId]/study/page.tsx`, `src/app/(app)/tree/[direction]/[grade]/skill/[skillId]/study/page.tsx`

**Interfaces:**
- Consumes: `getLevelByDirectionAndSlug`, `getModuleById`, `getTopicById`, `fetchStudyMaterial`, `resolveTopicAnchor`, `getTopicsByModuleId`.
- Produces:
  `type StudyPageData = { kind: "material"; material: StudyMaterialContent; anchor?: string } | { kind: "missing"; moduleTitle: string; topics: { id: string; title: string }[] }`;
  `getModuleStudyPageData(trackId: string, levelSlug: string, moduleId: string): StudyPageData | null`;
  `getTopicStudyPageData(trackId: string, levelSlug: string, topicId: string): { moduleId: string; anchor?: string } | null`.

- [x] **Step 1: Write the failing test**

```ts
it("returns material, missing stub and topic anchors", async () => {
  expect((await getModuleStudyPageData("android", "junior", "junior-osnovy"))?.kind).toBe("material");
  const missing = await getModuleStudyPageData("android", "middle", "middle-kotlin");
  expect(missing?.kind).toBe("missing");
  expect(await getModuleStudyPageData("android", "junior", "senior-kotlin")).toBeNull();
  expect(await getTopicStudyPageData("android", "junior", "junior-osnovy-perem"))
    .toEqual({ moduleId: "junior-osnovy", anchor: "peremennye" });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/study/model/study-page-data.test.ts`
Expected: FAIL — нет модуля.

- [x] **Step 3: Implement the resolver and wire the routes**

Resolver проверяет: уровень принадлежит треку, модуль принадлежит уровню, у модуля есть `materialId` и материал в реестре. Роут модуля рендерит `StudyMaterialPage` + `StudyMaterialContent`, при `missing` — `StudyMaterialMissing` (заглушка «Материал готовится» + список Topic). Роут темы вызывает `redirect(`/tree/${direction}/${grade}/category/${moduleId}/study#${anchor}`)`; если якоря нет — без хэша. Оба роута без `cookies()`/`headers()`.

- [x] **Step 4: Run tests and a build-level check**

Run: `npx vitest run src/features/study && npm run typecheck`
Expected: PASS; `npm run dev` вручную: `/tree/android/junior/category/junior-osnovy/study` показывает материал, `/tree/android/middle/category/middle-kotlin/study` — заглушку.

- [x] **Step 5: Commit**

```bash
git add src/features/study src/app
git commit -m "feat: serve study materials for modules and link topics to sections"
```

---

### Task 12: Генератор банка вопросов

**Files:**
- Create: `scripts/generate-questions.ts`, `content/curriculum/topic-bindings.json`, `src/data/questions/types.ts`, `src/data/questions/{junior,middle,senior}.ts`, `src/data/questions/index.ts`, `src/data/questions.test.ts`, `src/data/questions-binding.test.ts`
- Modify: `package.json` (`"generate:questions": "tsx scripts/generate-questions.ts"`, в `prebuild`)

**Interfaces:**
- Consumes: `readCurriculum`, `topics`, `modules`, `curriculumNodes`.
- Produces: `Question` (см. схему ниже), `questions: Question[]` (756), `getQuestionsByTopicId(topicId: string): Question[]`, `getQuestionLevelCounts(topicId: string): Record<LevelId, number>`, `getTotalQuestions(topicId: string): number`, `QUESTION_TYPE_LABEL: Record<QuestionType, string>`, `getQuestionTypeLabel(type: QuestionType): string`.
  `Question { id; curriculumNodeId; trackId; level; moduleId; topicId; topic; question; answer; rubric; type; tags; depth; difficulty; priority; source: "curriculum"; schemaVersion: 1 }`.

- [x] **Step 1: Write the failing test**

```ts
import { questions, getQuestionsByTopicId } from "./questions";
import { topics } from "./topics";

it("generates 756 questions bound to existing topics", () => {
  expect(questions).toHaveLength(756);
  expect(new Set(questions.map((q) => q.id)).size).toBe(756);
  expect(questions.every((q) => topics.some((t) => t.id === q.topicId))).toBe(true);
  expect(questions.every((q) => q.rubric.length > 0 && q.depth >= 1 && q.depth <= 5)).toBe(true);
  expect(questions.filter((q) => q.trackId === "android")).toHaveLength(640);
  expect(topics.every((t) => getQuestionsByTopicId(t.id).length >= 1)).toBe(true);
});

it("binds every question to a topic of its own curriculum node", () => {
  for (const q of questions) {
    const node = curriculumNodes.find((n) => n.id === q.curriculumNodeId)!;
    expect(node.topicIds).toContain(q.topicId);
    expect(q.moduleId).toBe(topics.find((t) => t.id === q.topicId)!.moduleId);
    expect(q.question).toBe(q.question.trim());
    expect(q.answer).toBe("");
  }
});
```

```ts
// src/data/questions-binding.test.ts — генератор обязан падать, а не публиковать банк
import { bindQuestions } from "../../scripts/generate-questions";

it("throws instead of emitting a question without a topic", () => {
  const node = { id: "junior.test", topicIds: ["junior-osnovy-perem"] };
  const question = { id: "junior.test.q001", text: "Q", type: "concept", tags: ["unknown-tag"] };
  expect(() => bindQuestions({ node, question, tagToTopic: {}, overrides: {} }))
    .toThrow(/unmatched junior\.test\.q001/);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/questions.test.ts src/data/questions-binding.test.ts`
Expected: FAIL — `Cannot find module './questions'`.

- [x] **Step 3: Implement the binding and generator**

`content/curriculum/topic-bindings.json`: `{ "tagToTopic": { "<tag>": "<topicId>" }, "questionOverrides": { "<questionId>": "<topicId>" } }`. Скрипт экспортирует чистую `bindQuestions({ node, question, tagToTopic, overrides }): string` — она возвращает `topicId` или бросает `Error("unmatched <questionId>")`/`Error("ambiguous <questionId>")`. Алгоритм: кандидаты = `topicIds` узла, чьи Topic имеют тег в `tagToTopic`; при 0 или >1 кандидатах — падение с перечислением id (для unmatched) и требованием override (для неоднозначных). `trackId` = `special.*` → префикс трека, иначе `android`. `level` из узла, `moduleId`/`topic` из Topic, `difficulty` = `Topic.difficulty`, `depth` = `theme.depth_range.max`, `priority` = `depth`, `rubric` = `${DEPTH_SCALE[depth]} Формат ответа: ${type}.`, `answer` = `""`. Заполнить `tagToTopic` по всем 212 тегам и override там, где тег встречается в нескольких Topic узла.

- [x] **Step 4: Run the generator and the test**

Run: `npm run generate:questions && npx vitest run src/data/questions.test.ts`
Expected: PASS, 756 вопросов, ни одного unmatched.

- [x] **Step 5: Commit**

```bash
git add scripts/generate-questions.ts content/curriculum/topic-bindings.json src/data/questions src/data/questions.test.ts src/data/questions-binding.test.ts package.json
git commit -m "feat: generate the interview question bank from curriculum v1.3.0"
```

---

### Task 13: Квиз на новом банке с фильтром по треку

**Files:**
- Modify: `src/features/quiz/model/quiz-question-loader.ts`, `use-quiz-questions.ts`, `components/QuizConsole.tsx`, `components/QuizSessionPanel.tsx`, `src/shared/ui/QuizInfoIcon.tsx`, `src/data/index.ts`
- Delete: `src/data/quiz-questions/`, `src/data/quiz-questions.test.ts`, `src/features/quiz/actions/grade-answer.ts`
- Test: `src/features/quiz/model/quiz-question-loader.test.ts` (переписать), `QuizSessionPanel.test.tsx` (обновить)

**Interfaces:**
- Consumes: `questions`, `QUESTION_TYPE_LABEL`.
- Produces: `loadQuestions(userLevelOrder: number, trackId: string): Promise<Question[]>`;
  `useQuizQuestions(userLevelOrder: number, trackId: string): { questions: Question[]; loading: boolean }`;
  `getTrackIdForLevel(levelId: string): string` (из `levels[].directionId ?? "android"`);
  `filterQuizPool(questions: Question[], options: { userLevelOrder: number; trackId: string; completedTopicIds: Set<string> }): Question[]`.

- [x] **Step 1: Write the failing test**

```ts
it("loads only the questions of the requested track and level", async () => {
  const android = await loadQuestions(3, "android");
  const kmp = await loadQuestions(1, "kmp");
  expect(android).toHaveLength(640);
  expect(android.every((q) => q.trackId === "android")).toBe(true);
  expect(kmp.every((q) => q.trackId === "kmp" && q.level === "junior")).toBe(true);
  expect(android.some((q) => q.id.startsWith("special."))).toBe(false);
});

it("returns an empty pool instead of foreign-track questions", () => {
  const questionsForTest = [
    { id: "a", trackId: "android", level: "junior", topicId: "junior-osnovy-perem" },
  ] as Question[];
  const pool = filterQuizPool(questionsForTest, {
    userLevelOrder: 1,
    trackId: "graphics",
    completedTopicIds: new Set(),
  });
  expect(pool).toHaveLength(0);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/quiz/model/quiz-question-loader.test.ts`
Expected: FAIL — `loadQuestions` принимает один аргумент и читает `quiz-questions`.

- [x] **Step 3: Switch the quiz to the new bank**

Лоадер грузит по уровням из `@/data/questions/*` и фильтрует по `trackId`. `QuizConsole` берёт `trackId = getTrackIdForLevel(progress?.currentLevelId ?? "junior")`, пул считает через `filterQuizPool(questions, { userLevelOrder, trackId, completedTopicIds })`; если отфильтрованный пул пуст, используется `questions` этого трека. Три состояния экрана: `loading` → скелетон; пул пуст после загрузки → сообщение «Для этого трека вопросы готовятся» и ссылка `[exit]`; иначе обычный квиз (сейчас при пустом пуле экран навсегда остаётся в `loading...`). Бейдж типа вопроса в карточке: `<span>{getQuestionTypeLabel(question.type)}</span>`. `QuizSessionPanel` показывает `question.topic` (имя Topic). `QuizInfoIcon` принимает `topicId` и считает по `getQuestionLevelCounts`. Удалить старые каталоги и `grade-answer.ts`.

- [x] **Step 4: Run tests**

Run: `npx vitest run src/features/quiz src/data && npm run typecheck`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A src/data src/features/quiz src/shared/ui/QuizInfoIcon.tsx
git commit -m "feat: quiz draws from the curated question bank per track"
```

---

### Task 14: Q&A на странице темы из нового банка

**Files:**
- Create: `src/features/tree/components/TopicInterviewQuestions.tsx`, `src/features/tree/components/TopicInterviewQuestions.test.tsx`
- Delete: `src/features/tree/components/SkillInterviewQuestions.tsx`, `src/data/study-interview-questions/`
- Modify: `src/features/tree/components/CategorySkillBlock.tsx`, `src/data/index.ts`

**Interfaces:**
- Consumes: `getQuestionsByTopicId`, `getQuestionTypeLabel`.
- Produces: `TopicInterviewQuestions({ topicId }: { topicId: string })` — `<details>` со списком вопросов, ответ `""` → «Ответ готовится», тип показан бейджем.

- [x] **Step 1: Write the failing test**

```tsx
it("shows the question with a type badge and the pending-answer note", () => {
  const html = renderToStaticMarkup(<TopicInterviewQuestions topicId="junior-osnovy-perem" />);
  expect(html).toContain("Вопросы на собеседовании");
  expect(html).toContain("Ответ готовится");
  expect(html).toMatch(/понятие|сравнение|отладка|проектирование/);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/tree/components/TopicInterviewQuestions.test.tsx`
Expected: FAIL — компонента нет.

- [x] **Step 3: Implement and rewire**

Компонент копирует разметку `SkillInterviewQuestions`, но берёт данные из `getQuestionsByTopicId(topicId)` и показывает бейдж `getQuestionTypeLabel(question.type)`. `CategorySkillBlock` передаёт `topicId`. Удалить старый каталог и компонент.

- [x] **Step 4: Run tests**

Run: `npx vitest run src/features/tree && npm run typecheck`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A src/features/tree src/data
git commit -m "feat: show interview questions from the curated bank on topic pages"
```

---

### Task 15: Роуты `module` / `topic` с редиректами

**Files:**
- Create: `src/app/(app)/tree/[track]/[level]/module/[moduleId]/page.tsx`, `.../module/[moduleId]/study/page.tsx`, `src/app/(app)/tree/[track]/[level]/topic/[topicId]/page.tsx`, `.../topic/[topicId]/study/page.tsx`
- Delete: `src/app/(app)/tree/[direction]/...` (вся ветка)
- Modify: `next.config.ts` (`redirects`), все внутренние ссылки (`grep "/tree/"`)
- Test: `next.config.test.ts` (в корне)

**Interfaces:**
- Consumes: `getLevelByDirectionAndSlug`, `getModuleById`, `getTopicById`, `getModuleStudyPageData`, `getTopicStudyPageData`.
- Produces: URL `/tree/[track]/[level]/module/[moduleId]`, `/tree/[track]/[level]/topic/[topicId]` и их `/study`.

- [x] **Step 1: Write the failing test**

```ts
import config from "./next.config";

it("redirects the pre-v2 course URLs", async () => {
  const rules = await config.redirects!();
  const bySource = new Map(rules.map((r) => [r.source, r.destination]));
  expect(bySource.get("/tree/:direction/:grade/category/:categoryId"))
    .toBe("/tree/:direction/:grade/module/:categoryId");
  expect(bySource.get("/tree/:direction/:grade/skill/:skillId/study"))
    .toBe("/tree/:direction/:grade/topic/:skillId/study");
  expect(rules.every((r) => r.permanent)).toBe(true);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run next.config.test.ts`
Expected: FAIL — `redirects` не определён.

- [x] **Step 3: Move the routes**

`git mv` директорий `[direction]→[track]`, `[grade]→[level]`, `category→module`, `skill→topic`; в page-компонентах переименовать параметры и локальные `category/skill` в `module/topic`. Добавить 4 правила редиректа (`permanent: true`) с сохранением строки запроса. Обновить ссылки: `/tree/${track}/${level}/module/${moduleId}` и `.../topic/${topicId}`.

- [x] **Step 4: Run tests, typecheck and manual checks**

Run: `npx vitest run next.config.test.ts && npm run typecheck && npm test`
Expected: PASS; вручную: старый URL отдаёт 308 на новый и открывает ту же страницу.

- [x] **Step 5: Commit**

```bash
git add -A src/app next.config.ts next.config.test.ts
git commit -m "feat: rename course routes to module and topic with redirects"
```

---

### Task 16: Подписи UI и счётчики

**Files:**
- Modify: `src/features/tree/components/*` (карточки, счётчики), `src/features/dashboard/**`, `src/features/roadmap/**` — только текстовые подписи
- Test: `src/features/tree/components/tree-labels.test.tsx`

**Interfaces:**
- Consumes: — 
- Produces: `TREE_LABELS = { module: "модуль", topic: "тема", lesson: "урок" }` в `src/features/tree/model/tree-labels.ts`.

- [x] **Step 1: Write the failing test**

```ts
it("uses one vocabulary for module, topic and lesson", () => {
  expect(TREE_LABELS).toEqual({ module: "модуль", topic: "тема", lesson: "урок" });
  const html = renderToStaticMarkup(<LevelProgressSummary done={3} total={9} />);
  expect(html).toContain("3/9 тем");
  expect(html).not.toContain("подтем");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/tree/components/tree-labels.test.tsx`
Expected: FAIL — нет `tree-labels`.

- [x] **Step 3: Apply the vocabulary**

Добавить `tree-labels.ts` и заменить видимые строки: «раздел» → «модуль», «подтема/подтемы» → «урок/уроки» в подписях и текстах-заглушках; счётчик «N/M тем» оставить для Topic.

- [x] **Step 4: Run tests**

Run: `npm test`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add -A src/features
git commit -m "fix: use module, topic and lesson wording across the app"
```

---

### Task 17: Прекомпиляция материалов в блоки

**Files:**
- Create: `scripts/build-study-blocks.mjs`, `content/study-blocks/<materialId>.json`, `src/features/study/model/study-blocks-loader.ts`, `src/features/study/model/study-blocks-loader.test.ts`
- Modify: `package.json` (шаг в `prebuild`)

**Interfaces:**
- Consumes: `parseStudyDocument`, `STUDY_MATERIALS`.
- Produces: `loadStudyBlocks(materialId: string): StudyDocument | null` — читает JSON-файл, форма идентична `StudyDocument`.

- [x] **Step 1: Write the failing test**

```ts
it("precompiled blocks match the parser output byte for byte", async () => {
  const built = await loadStudyBlocks("osnovy-programmirovaniya-kotlin");
  const parsed = parseStudyDocument(
    (await fetchStudyMaterial("osnovy-programmirovaniya-kotlin"))!.content,
    { grade: "junior" },
  );
  expect(built).toEqual(parsed);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/features/study/model/study-blocks-loader.test.ts`
Expected: FAIL — нет файлов блоков.

- [x] **Step 3: Implement the build and loader**

Скрипт для каждого материала пишет `content/study-blocks/<id>.json` (`JSON.stringify(document, null, 2)`). Парсер импортируется с явным расширением: `import { parseStudyDocument } from "../src/features/study/model/parse-study-document.ts"` — файл не имеет импортов, поэтому Node 24 снимает типы сам (добавить `--no-warnings` в скрипт, чтобы не было `MODULE_TYPELESS_PACKAGE_JSON`). Тест прогоняется по всем 10 материалам.

- [x] **Step 4: Run the build and the test**

Run: `node scripts/build-study-blocks.mjs && npx vitest run src/features/study/model/study-blocks-loader.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add scripts/build-study-blocks.mjs content/study-blocks src/features/study/model package.json
git commit -m "feat: precompile study materials into portable blocks for offline clients"
```

---

### Task 18: Порты курса и чистое ядро

**Files:**
- Create: `src/core/domain/course/types.ts`, `src/core/domain/course/course-rules.ts`, `src/core/domain/course/course-rules.test.ts`, `src/ports/course-catalog-repository.ts`, `src/ports/question-repository.ts`, `src/ports/study-material-repository.ts`, `src/adapters/catalog/data-catalog-repository.ts`
- Modify: `src/architecture.baseline.json`, `src/architecture.test.ts` (только baseline), `src/features/quiz/model/quiz-question-loader.ts` (`filterQuizPool` становится тонкой обёрткой над `selectQuizPool`, поведение не меняется)

**Interfaces:**
- Consumes: ничего из `@/data` (ядро обязано быть чистым).
- Produces:
  `CourseCatalogRepository { getTracks(): Track[]; getLevels(trackId: string): Level[]; getModules(levelId: string): Module[]; getTopics(moduleId: string): Topic[] }`;
  `QuestionRepository { getByTopic(topicId: string): Question[] }`;
  `StudyMaterialRepository { getModuleMaterial(moduleId: string): StudyDocument | null }`;
  `selectQuizPool({ questions, userLevelOrder, trackId, completedTopicIds }): Question[]` в `course-rules.ts`.

- [x] **Step 1: Write the failing test**

```ts
it("selects a track-scoped pool and falls back when empty", () => {
  const qs = [
    { id: "a", trackId: "android", level: "junior" },
    { id: "b", trackId: "kmp", level: "junior" },
    { id: "c", trackId: "android", level: "senior" },
  ] as Question[];
  expect(selectQuizPool({ questions: qs, userLevelOrder: 1, trackId: "android", completedTopicIds: [] }).map((q) => q.id))
    .toEqual(["a", "c"]);
  expect(selectQuizPool({ questions: qs, userLevelOrder: 1, trackId: "graphics", completedTopicIds: [] }))
    .toHaveLength(0);
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/core/domain/course/course-rules.test.ts`
Expected: FAIL — нет модуля.

- [x] **Step 3: Implement core, ports and the web adapter**

Ядро импортирует только собственные типы (никаких `@/data`, React, Firebase). `src/core/domain/course/types.ts` объявляет структурные типы `Track`/`Level`/`Module`/`Topic` с теми же полями, что и `src/data`; адаптер приводит данные через `satisfies`, поэтому расхождение полей — ошибка компиляции. Web-адаптер `DataCatalogRepository` реализует порт поверх `src/data`. Зарегистрировать адаптер в `src/composition/services-context.tsx` рядом с существующими сервисами. Обновить `src/architecture.baseline.json` (перегенерировать по инструкции теста).

- [x] **Step 4: Run tests**

Run: `npx vitest run src/core src/architecture.test.ts && npm run typecheck`
Expected: PASS, нарушений слоёв нет.

- [x] **Step 5: Commit**

```bash
git add src/core src/ports src/adapters src/composition src/architecture.baseline.json
git commit -m "refactor: expose the course through ports for offline clients"
```

---

## Финальная проверка

- [x] `npm run generate:course`, `npm run generate:materials`, `npm run generate:questions`, `node scripts/build-study-blocks.mjs` — идемпотентны, `git status` чистый после повторного запуска.
- [x] `npm run lint && npm run typecheck && npm test` — зелёные.
- [x] Вручную: junior-модуль с материалом, senior-модуль без материала, переход по теме с якорем, квиз на android и на kmp, старый URL отдаёт 308.
- [x] В `docs/superpowers/specs/2026-12-13-course-architecture-v2.md` отметить выполненные пункты и зафиксировать отличия от первоначальной версии (плоские роуты, якоря из Markdown, `AssessmentData.subtopics` без переименования).
