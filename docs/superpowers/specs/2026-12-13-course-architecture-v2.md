# Дизайн: архитектура курса v2 (Track → Level → Module → Topic → Lesson)

- Дата: 2026-12-13
- Статус: реализовано (2026-12-13), все 18 задач плана выполнены
- Ветка: текущая `feat/course-v1.3-adaptation` (переделка под curriculum v1.3 уже начата коммитом `0330bbb`; новая ветка не создаётся)
- Заменяет в части вопросов и привязки материалов: `docs/superpowers/specs/2026-11-26-study-interview-questions-and-ai-interviewer-design.md` (описанные там `materialId`, `attachStudyInterviewQuestions()` и `strong-middle` в коде отсутствуют и не реализуются)

## 0. Цель и границы

Привести модель курса к единой иерархии, вернуть связь «модуль → файл учебного материала → страница»,
свести два разрозненных набора вопросов в один банк с корректной привязкой к темам и подготовить
данные к переносу на KMP (offline-версия).

В границах задачи:

1. Терминология и слой данных (`Track`, `Level`, `Module`, `Topic`, `Lesson`, `CurriculumNode`).
2. `Module.materialId` + возврат серверных study-страниц.
3. Единый банк вопросов, сгенерированный из curriculum JSON v1.3.0, с выверенной привязкой к Topic.
4. Роуты и подписи UI под новую терминологию.
5. Задел под offline: манифест курса, порты, прекомпиляция материалов в блоки.

Вне границ: наполнение материалами middle/senior/треков, изменение формулировок вопросов, перенос
состояния на новую схему Firestore (только подготовка), KMP-приложение.

## 1. Глоссарий (окончательный)

| Термин | Смысл | Сейчас в коде | После |
| --- | --- | --- | --- |
| `Track` | android, kmp, graphics, hardware, enterprise, form_factors | `Direction` / `directions.ts` | `Track` / `tracks.ts` |
| `Level` | junior / middle / senior | `Level` / `levels.ts` | без изменений |
| `Module` | «Основы программирования» — заголовок раздела в UI | `Category` / `categories.ts` | `Module` / `modules.ts` + `materialId?` |
| `Topic` | «Переменные» — единица счётчика «N/M тем» | `Skill` / `skills/*` | `Topic` / `topics/*`, `moduleId`, `lessons` |
| `Lesson` | «val vs var» — элемент с галочкой | `Skill.subtopics: string[]` | `Topic.lessons` (строки на этом этапе) |
| `CurriculumNode` | `junior.cs_oop` — узел curriculum JSON, вне иерархии | `CurriculumTheme` / `themes.ts` | `CurriculumNode`, поле `topicIds` |

Правила терминологии:

- Слово «тема» в UI означает только `Topic` (счётчик «N/M тем»).
- Узел curriculum JSON называется `CurriculumTheme` в данных курса и `CurriculumNode` в коде приложения;
  в UI он не показывается.
- Термин `topic` в JSON (`topic_access_policy`, `topic_mastery_policy`, `topic_content_extension_schema`)
  означает именно `CurriculumNode`, а не наш `Topic`. Это источник текущей путаницы; в новом коде
  такое словоупотребление запрещено.

## 2. Инварианты

1. **Строковые id не меняются.** `junior-osnovy`, `junior-osnovy-perem`, тексты уроков — это ключи в
   `users/{uid}/state/current` (`assessments[topicId].subtopics[lessonTitle]`) и в метаданных достижений.
   Меняются только типы, поля в памяти, имена файлов, роуты и подписи.
2. **`Assessment.subtopics` — persisted-имя.** До `STATE_SCHEMA_VERSION = 3` домен использует
   `Topic.lessons`, а адаптер состояния продолжает читать и писать `subtopics`. Маппинг обязателен и
   покрыт round-trip тестом.
3. **Материал — данные, а не JSX.** Markdown остаётся источником; реестр генерируется и читается только
   на сервере (`fetchStudyMaterial`). Импорт `study-materials.generated.ts` в клиентский компонент запрещён.
4. **Вопросы имеют ровно один источник** — сгенерированный банк. `quiz-questions/` и
   `study-interview-questions/` удаляются.
5. **Формулировки вопросов из v1.3.0 не редактируются.** Допустима только нормализация полей.

## 3. Текущее состояние (проверенные факты)

- Материалы: 10 junior-файлов в `content/study-materials/junior/`. Middle/senior-папок нет.
- Study-роуты `/tree/[direction]/[grade]/{category|skill}/.../study` существуют, но рендерят заглушку
  «Учебный материал обновляется»; ссылок на них в UI нет. Рабочая версия с
  `fetchStudyMaterial(materialId)` была удалена в `0330bbb`.
- Структура материалов совпадает с маппером: `H2`-секции материала = `Topic` модуля те же по названию
  и порядку, плюс две служебные секции («Итоговая самопроверка», «Источники»). Исключение —
  `kotlin-basics.md`: legacy-файл с 17 `H1` вместо `H2`.
- В материалах остались 86 пустых `### Вопросы на собеседовании` (заголовки после выноса `:::qa`).
- Id файла ≠ id модуля: `android-basics` → `junior-android`, `testing-basics` → `junior-test` и т.д.
  Привязка по конвенции невозможна без переименования файлов.
- Всего 54 модуля: 10 junior (все с материалом), 17 middle (10 middle + 7 strong), 12 senior, 15 трековых.
  Материала не имеют 44.
- Вопросы существуют в двух копиях: `src/data/quiz-questions/` (756) и
  `src/data/study-interview-questions/` (96, по одному на Topic, дубль подмножества).
- Curriculum JSON: `question_schema = { id, text, type, tags }`, поля `difficulty` на уровне вопроса нет —
  глубина задана `depth_range` (1..5) на уровне узла. Привязки «вопрос → Topic» в JSON тоже нет.
- Вопросы: junior 193 + middle 278 + senior 169 = 640 в ядре, плюс 116 в `specialization_tracks`
  (kmp 29, graphics 25, hardware 21, enterprise 19, form_factors 22) = 756. Текущие грейд-пулы уже
  смешали трековые вопросы с ядровыми (junior 221 = 193 + 28).
- Текущая привязка была механической (`skillId = ids[idx % len(ids)]`), поэтому встречаются вопросы
  OOP на Topic «Переменные», а `junior-async-thread` держит 10 вопросов при 1–2 у соседей.
- Поле `topic` в `QuizQuestion` содержит имя curriculum-узла («Programming fundamentals, OOP и SOLID»)
  и именно оно показывается в `QuizSessionPanel`.
- `gradeAnswer` (`src/features/quiz/actions/grade-answer.ts`) — мёртвый код, нигде не импортируется.
- `src/architecture.baseline.json` содержит пути `@/data/skills` и требует перегенерации при переименовании.

## 4. Фаза 0. Curriculum JSON как источник истины

- `android_kotlin_interview_roadmap_v1.3.0_tagged.json` → `content/curriculum/v1.3.0.json` (509 КБ).
- `content/curriculum/README.md`: файл read-only, руками не правится, всё производное генерируется.
- `scripts/generate-course-data.mjs` заменяет `scripts/generate-course-v13-data.py` и генерирует
  `src/data/topics/*`, `src/data/modules.ts`, `src/data/curriculum-nodes.ts`, `src/data/questions/*`,
  `content/course.manifest.json`. Python-скрипт удаляется (содержит `strong-middle` и рассинхронизирован).
- Команда: `npm run generate:course` (плюс в `prebuild`, как `generate:materials`).

Готово, когда генератор воспроизводит текущие id и тексты уроков без изменений (`git diff` пустой).

## 5. Фаза 1. Нейминг с алиасами

Порядок замен механический, по границам слов, от типа к полю:

```
directions.ts → tracks.ts            Direction → Track, DEFAULT_DIRECTION_ID → DEFAULT_TRACK_ID
categories.ts → modules.ts           Category → Module, name → title, sortOrder → order
skills/*      → topics/*             Skill → Topic, categoryId → moduleId, name → title,
                                     subtopics → lessons, sortOrder → order
themes.ts     → curriculum-nodes.ts  CurriculumTheme → CurriculumNode, skillIds → topicIds
```

Правила:

- `src/data/index.ts` экспортирует новые имена как основные; старые (`Category`, `Skill`,
  `getCategoryById`, `getSkillsByCategoryId`, `categories`, `skills`) остаются deprecated-обёртками
  на одну фазу, чтобы приложение было зелёным на каждом шаге.
- Домен работает с `Topic.lessons`; адаптер `src/adapters/firestore-client/state.ts` переводит
  `lessons ↔ subtopics`. Миграция схемы — Фаза 5.
- `src/architecture.baseline.json` перегенерируется; тесты данных переезжают вместе с файлами
  (`skills.test.ts` → `topics.test.ts`, `themes.test.ts` → `curriculum-nodes.test.ts`).
- Ключ `Assessment.subtopics` в Firestore не меняется.

Готово, когда `lint`, `typecheck`, `test` зелёные, а `git diff` по строкам `id:` и `lessons:` содержит
только имена полей, без изменённых значений.

## 6. Фаза 2. Материалы → рендерер

### 6.1. Привязка

Явное поле `Module.materialId` (конвенция «имя файла = id модуля» не вводится, файлы не переименовываются).

| Module | materialId | Topics |
| --- | --- | --- |
| `junior-osnovy` | `osnovy-programmirovaniya-kotlin` | 9 |
| `junior-kotlin` | `kotlin-basics` (требует H1 → H2) | 13 |
| `junior-android` | `android-basics` | 16 |
| `junior-ui` | `ui-basics` | 11 |
| `junior-data` | `data-and-storage-basics` | 8 |
| `junior-async` | `asynchronous-basics` | 7 |
| `junior-arch` | `architecture-basics` | 9 |
| `junior-nav` | `navigaciya-i-komponenty` | 5 |
| `junior-test` | `testing-basics` | 3 |
| `junior-tools` | `tools-basics` | 5 |

`materialId` опционален: 44 модуля без материала получают `materialMissing: true` в манифесте.

### 6.2. Роуты

- `/tree/[track]/[level]/module/[moduleId]/study` — серверный рендер:
  `fetchStudyMaterial(module.materialId)` → `StudyMaterialPage` + `StudyMaterialContent`.
- `/tree/[track]/[level]/module/[moduleId]/topic/[topicId]/study` — редирект на материал модуля с
  `#<sectionAnchor>`. Anchor берётся из `{#...}` заголовка секции и хранится в `Topic.sectionAnchor`.
- Модуль без материала: заглушка «Материал готовится» + список Topic. Не `notFound()`.
- Ссылки на материал появляются в UI карточки модуля и карточки Topic.

### 6.3. Тест целостности (`materials.test.ts`)

- `materialId` существует в реестре; `material.grade === level.id`.
- У каждого Topic модуля ровно одна секция (по `sectionAnchor`, иначе по нормализованному `title`).
- Нет материала-сироты; нет двух модулей с одним `materialId`.
- Если `materialMissing`, то `materialId` пуст (и наоборот).

### 6.4. Гигиена контента

- Удалить 86 пустых `### Вопросы на собеседовании`.
- `kotlin-basics.md`: один `H1` + `H2`-секции (убрать зависимость от legacy-ветки `shiftHeadings`).
- Переписать `STUDY_MATERIALS_FORMATTING.txt`: `materialId` вместо `studyMaterial`, без `:::qa`,
  зафиксировать требование «число `H2`-секций = числу Topic модуля + 2 служебные».
- Удалить `qa`-блок целиком: тип в `StudySectionBlock`, `StudyQa.tsx`, `study-qa*` в
  `study-blocks.ts` и `globals.css`, ветку парсера (`QA_OPEN`, `QA_ITEM`), тесты. Golden-фикстуры
  пересобираются осознанно (`npm run study:golden`) с построчным ревью дифа.

## 7. Фаза 3. Единый банк вопросов (756)

### 7.1. Схема

```ts
interface Question {
  id: string;                // как в JSON: junior.cs_oop.q001 / special.kmp.junior.q001
  curriculumNodeId: string;  // junior.cs_oop
  trackId: string;           // android | kmp | graphics | hardware | enterprise | form_factors
  level: LevelId;
  moduleId: string;
  topicId: string;
  topic: string;             // Topic.title — «Переменные», а не имя curriculum-узла
  question: string;          // text
  answer: string;            // "" → «Ответ готовится»
  rubric: string;            // `${depth_scale[depth]} Формат ответа: ${type}.`
  type: QuestionType;        // concept | comparison | code_analysis | implementation | debugging
                             // | design | tradeoff | scenario | system_design | practical | experience
  tags: string[];
  depth: number;             // 1..5 из theme.depth_range.max
  difficulty: Difficulty;    // = Topic.difficulty (junior easy / middle medium / senior hard)
  priority: number;          // вес выбора в квизе, сохраняем текущее значение
  source: "curriculum";
  schemaVersion: 1;
}
```

`difficulty` не выдумывается: в JSON её нет, поэтому наследуется от `Topic.difficulty`.

### 7.2. Привязка вопрос → Topic

1. Словарь `tag → topicId` по каждому модулю (212 тегов: `null-safety → junior-kotlin-null`,
   `scope-functions → junior-kotlin-scope`, …) — разовая авторская ревизия.
2. Жёсткое ограничение: кандидат обязан входить в `CurriculumNode.topicIds` (`curriculum-map.ts`)
   своего узла. Вопрос из `junior.cs_oop` не может попасть на Topic «Переменные», если тот не в этом узле.
3. Неоднозначности разрешаются по специфичности тега; всё спорное попадает в отчёт
   `docs/superpowers/specs/2026-12-13-question-topic-binding.md` со статусами
   `suggested | needs_review | unmatched`.
4. Итерируем до `needs_review = 0` и `unmatched = 0`; отчёт остаётся в репозитории как артефакт ревизии.
5. 116 вопросов `specialization_tracks` привязываются к Topic трековых модулей, `trackId ≠ android`.

Если для вопроса нет подходящего Topic, создаётся новый Topic в нужном Module (id по конвенции,
порядок `order`), а не «приклеивается» к чужому.

### 7.3. Совместимость с квизом

- `QuizConsole`, `use-quiz-questions`, `quiz-question-loader`, `QuizInfoIcon` переводятся на `topicId`.
- Фильтр пула: `level <= уровень пользователя` **и** `trackId === выбранный трек` (по умолчанию
  `android`) **и** у Topic отмечен хотя бы один Lesson. Пустой пул → фолбэк на все вопросы уровня трека.
- Вес выбора `max(1, 6 - priority)` не меняется; дневной лимит и `incrementDailyCount()` не меняются.
- `interviewTurn` не меняется: он получает `question` + `rubric`.
- В карточке вопроса показывается бейдж типа (`QUESTION_TYPE_LABEL`: concept → «понятие»,
  debugging → «отладка», design → «проектирование» и т.д.).
- Панель сессии показывает `Topic.title` вместо имени curriculum-узла.
- Удаляются `src/data/quiz-questions/`, `src/data/study-interview-questions/`, мёртвый `grade-answer.ts`.
- `SkillInterviewQuestions` (→ `TopicInterviewQuestions`) читает новый банк; `answer: ""` → «Ответ готовится».

### 7.4. Инварианты (`questions.test.ts`)

- `id` уникальны и совпадают с JSON; счётчики по уровням и трекам равны JSON (193/278/169 + 116 = 756).
- `topicId` существует, `topic.moduleId === moduleId`, `trackId` согласован с модулем.
- Каждый Topic имеет ≥ 1 вопрос; нет вопросов на Topic чужого модуля.
- `type` ∈ `question_schema.type`; `depth ∈ 1..5`; `difficulty === Topic.difficulty`.
- Непустой `answer` встречается только там, где он реально написан (в v1.3.0 — нигде).

## 8. Фаза 4. Роуты и подписи

- `/tree/[track]/[level]/module/[moduleId]`, `/tree/[track]/[level]/module/[moduleId]/topic/[topicId]`.
- Старые сегменты `category/` и `skill/` → 308 в `next.config.ts` (`redirects()`), с сохранением `#anchor`.
- Проверить `protectedRoutes` в `src/proxy.ts` после смены сегментов (покрытие `/tree` префиксное).
- Подписи: «раздел» → «модуль», «подтема» → «урок»; счётчик «N/M тем» остаётся у Topic.

## 9. Фаза 5. Задел под KMP offline

- `content/course.manifest.json` (+ `schemaVersion`): tracks → levels → modules (`materialId`, `order`,
  `materialMissing`) → topics (`lessons`, `difficulty`, `required`, `sectionAnchor`) → счётчики вопросов.
- `src/core/domain/course/*` — чистые типы и правила без импортов `@/data`.
- Порты: `CourseCatalogRepository`, `StudyMaterialRepository`, `QuestionRepository`, `ProgressRepository`.
  Web-адаптер — реестр и Firestore; KMP — bundle и SQLDelight.
- Прекомпиляция Markdown на сборке в `study/<materialId>.blocks.json`: `StudyDocument`
  (meta + sections + typed blocks) фиксируется как публичная схема, KMP рендерит блоки своим UI
  без Markdown-парсера.
- `Lesson.id` (slug) и `STATE_SCHEMA_VERSION = 3` (`subtopics → lessons`, `title → slug`) — отдельной
  задачей после Фазы 3, чтобы не смешивать миграцию прогресса с перепривязкой вопросов.
- Offline-бандл по модулям (манифест + ленивое чтение материала), не монолит ~1 МБ.

## 10. Проверка

Каждая фаза закрывается `npm run lint && npm run typecheck && npm test` (Node 24.19 подходит;
`npm test` требует `^22.22` или `>=24.8`).

Дополнительно:

- Фаза 0: `npm run generate:course` идемпотентен, diff пустой.
- Фаза 2: `npm run study:golden` + ревью дифа; `study-html-validity` зелёный.
- Фаза 3: отчёт привязки без `needs_review`/`unmatched`; ручная выборка 20 вопросов на Module.
- Фаза 4: старые URL отдают 308 и ведут на правильную секцию.

## 11. Риски и меры

1. **756 привязок — ручная часть, правильного ответа в JSON нет.**
   Мера: словарь тегов + ограничение узлом + отчёт ревизии + инварианты против перекосов
   (сейчас `junior-async-thread` держит 10 вопросов из-за round-robin).
2. **Потеря прогресса при переименовании `subtopics`.**
   Мера: в домене `lessons`, в Firestore остаётся `subtopics`; round-trip тест адаптера; миграция
   только в Фазе 5 вместе с `STATE_SCHEMA_VERSION`.
3. **`kotlin-basics.md` и golden-фикстуры.**
   Мера: конвертация H1 → H2 отдельным коммитом до подключения роута; пересборка golden с ревью.
4. **1200+ упоминаний `skillId` и `architecture.baseline.json`.**
   Мера: алиасы на одну фазу, замена по границам слов, перегенерация baseline; приложение зелёное
   на каждом шаге, без «больших» коммитов.
5. **Трековые вопросы в Android-квизе.**
   Мера: `trackId` в схеме и фильтр по выбранному треку; тест «android-пул содержит только android».
6. **Монолитный реестр материалов (~1 МБ).**
   Мера: остаётся server-only; в Фазе 5 дробится на блоки по модулям.

## 12. Журнал решений

| Вопрос | Решение |
| --- | --- |
| Связь Module ↔ материал | явное `Module.materialId`, файлы не переименовываем |
| Сложность вопроса | наследуем `Topic.difficulty` (в JSON её нет) |
| Глубина выверки привязки | все 756 вопросов |
| Переименование | поэтапно, с deprecated-алиасами, id не меняем |
| Curriculum JSON | постоянный источник истины в `content/curriculum/` |
| `:::qa` / `StudyQa` | удалить как мёртвую ветку |
| Порядок работ | нейминг → материалы → вопросы → роуты |
| Вопросы спец-треков | фильтр по `trackId`, Android-квиз без KMP/graphics |
| Модули без материала | заглушка «Материал готовится», `materialMissing` в манифесте |
| Поле `type` вопроса | хранить и показывать бейджем в карточке квиза |

## 13. Статус реализации (2026-12-13)

Выполнено по плану `2026-12-13-course-architecture-v2.md` (Tasks 1–18), каждая задача —
отдельный conventional-коммит в ветке `feat/course-v1.3-adaptation`:

- Curriculum JSON v1.3.0 в `content/curriculum/v1.3.0.json` как источник истины, `readCurriculum()`.
- Слой данных: `Track`, `Module` (+ `materialId`), `Topic` (+ `lessons`), `CurriculumNode` (+ `topicIds`);
  старые имена сохранены deprecated-алиасами с маппингом полей. Строковые id и тексты уроков не изменены
  (сверено скриптом по HEAD для всех 288 Topic).
- Манифест курса (`npm run generate:course`, tsx), прекомпиляция материалов в `content/study-blocks/*.json`.
- Материалы: удалены 86 пустых «Вопросы на собеседовании», `kotlin-basics.md` переведён на один H1 + H2-секции,
  удалён мёртвый `:::qa`/`StudyQa`; golden-фикстуры пересобраны, диф — только удалённые пустые заголовки и qa-секция фикстура.
- Индекс секций материалов + `resolveTopicAnchor`; `Module.materialId` у 10 junior-модулей (44 без материала — заглушка
  «Материал готовится» со списком Topic, не 404).
- Единый банк из 756 вопросов, сгенерированный из JSON (`npm run generate:questions`):
  `tagToTopic` + 353 точечных override в `content/curriculum/topic-bindings.json`; генератор падает на
  unmatched/ambiguous/outside-node вместо публикации банка. Квиз фильтрует по `trackId` и уровню,
  показывает бейдж типа вопроса; пустой пул трека — сообщение, а не вечный loading.
- Роуты `/tree/[track]/[level]/module/[moduleId]` и `/topic/[topicId]` (+ study), старые `category/` и `skill/` — 308.
- Подписи «модуль / тема / урок» в UI.
- Порты `CourseCatalogRepository` / `QuestionRepository` / `StudyMaterialRepository`, чистое ядро
  `src/core/domain/course` (`selectQuizPool`), web-адаптер в `src/adapters/catalog`.

Отличия от первоначальной версии дизайна (приняты при реализации):

1. **Плоские роуты темы**: `/tree/[track]/[level]/topic/[topicId]` (модуль вычисляется из Topic),
   а не вложенные под модулем — 308-редиректы не требуют поиска по данным.
2. **Якоря из Markdown**: `Topic.sectionAnchor` не хранится в данных; якорь выводится из материала
   при генерации индекса секций (`resolveTopicAnchor(materialId, topicOrder)`).
3. **`AssessmentData.subtopics` без переименования**: persisted-имя Firestore сохранено до отдельной
   задачи со `STATE_SCHEMA_VERSION = 3`; в домене источники галочек — `Topic.lessons`, ключ в `subtopics` — текст урока.
4. **Покрытие вопросами**: 82 Topic не имеют семантически подходящего вопроса в своих узлах (список —
   waiver в `src/data/questions.test.ts`); вопросы к ним не приклеиваются насильно. Два gap-Topic
   (`junior-data-paging`, `junior-tools-communication`) не имеют секции в материале — ссылка ведёт на начало материала.
5. Тест привязки материалов живёт в `src/features/study/materials-binding.test.ts` (слой `data` не может импортировать `features`);
   тест редиректов — в `src/next-config.test.ts` (vitest include только `src/**`); адаптер каталога зарегистрирован
   в серверной композиции (`server-services.ts`), а не в клиентском контексте (нет fs в клиентском бандле).
