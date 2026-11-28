# План ревью тестов: качество вместо количества

- Дата: 2026-11-28
- Ветка: `review/architecture`
- Статус: применён (2026-11-28)

## 1. Принципы отбора

Тест оставляем, если он проверяет **поведение или инвариант**, который иначе
легко сломать и который дорого проверять вручную:

- чистая доменная логика с нетривиальными правилами;
- контракты данных и инварианты контента (roadmap-links, skills, study golden);
- границы слоёв и «ловушки производительности» (markdown pipeline, ReactMarkdown);
- ошибки/отказы внешних систем (permission-denied, quota, lock, session reset);
- реальные пользовательские сценарии (взаимодействие, доступность).

Тест удаляем или переписываем, если он:

- проверяет точную строку Tailwind-класса или подстроку CSS без поведения;
- проверяет константы («duration > 0», «список не пуст») без контекста;
- дублирует другой тест с теми же входными данными;
-Защищает одноразовый визуальный регресс, а не текущий контракт.

## 2. Оставить без изменений (критическое ядро)

Эти тесты соответствуют AGENTS.md и защищают реальные инварианты:

- `src/architecture.test.ts` + baseline — границы слоёв.
- `src/features/study/**`: `study-render-golden.test.tsx`,
  `study-html-validity.test.tsx`, `study-markdown-usage.test.tsx`,
  `markdown-pipeline-build.test.ts`, `study-blocks.test.ts`,
  `study-blocks-dom.test.tsx`, `parse-study-document.test.ts`,
  `study-block-renderer.test.tsx`, `markdown-components.test.tsx`,
  `markdown-pipeline.test.tsx`, `study-document-structure.test.ts`,
  `study-materials.test.tsx`, `study-formatting-guide.test.ts`,
  `study-guide-examples.test.tsx`, `study-code-languages.test.tsx`,
  `study-material-anchors.test.ts`, `study-toc-model.test.tsx`.
- `src/core/domain/*`: `achievement-conditions`, `scoring`, `weights`,
  `level-requirements`, `roadmap-graph`, `streak`, `currency`, `profile`,
  `profile-level`, `roadmap-sort`.
- `src/core/use-cases/*` — все три теста (compute-assessment-toggle,
  compute-buy-item, compute-streak-sync).
- `src/data/*`: `quiz-questions`, `roadmap-links`, `skills`.
- `src/adapters/firestore-client/state.test.ts`, `streak-commands.test.ts`,
  `currency-commands.test.ts`.
- `src/shared/lib/*`: `live-store`, `auth-store`, `once-per-session`,
  `permission-denied`, `session-reset`, `user-state-lock`, `toast-state`,
  `firestore-metrics` (если есть).
- `src/lib/{close-target,layout,theme,version,viewport}.test.ts` — чистые
  утилиты с реальными правилами.

## 3. Удалить (низкая польза, хрупкие)

| Файл | Причина |
|---|---|
| `src/app/globals-layout.test.ts` | Проверяет подстроки CSS и Tailwind-классы в исходниках; ломается при любом редизайне, не проверяя поведение. Адекватной замены на уровне кода нет — удалить. |
| `src/app/globals-theme.test.ts` | Аналогично: `expect(css).toContain("--color-slate-950: #16140f;")`. Хрупкая проверка строки. |
| `src/app/app-icons.test.ts` (частично) | Удалить проверки точных цветов и пикселей PNG/SVG (`expectPaper`, `CORAL`, `not.toContain("#020617")`). Оставить тест формы `manifest()` (список и purpose иконок) и размеры PNG — это контракт. |
| `src/shared/ui/AppCloseButton.test.tsx` | Тривиальный рендер ссылки; проверяет `aria-label` и `<svg>` как строки. Экономия нулевая. |
| `src/shared/ui/PageSummaryCard.test.tsx` | Проверяет `card-surface`/`h-full` в разметке — чистый CSS-assert. |
| `src/shared/ui/skeletons/SkillDetailSkeleton.test.tsx` | Проверяет отсутствие `xl:grid-cols-2`; это визуальный регресс, а не контракт. |
| `src/features/quiz/components/QuizShell.test.tsx` | Проверяет `hidden xl:flex` и отсутствие `max-w-[2000px]` — те же хрупкие CSS-строки. |
| `src/features/quiz/components/QuizSessionPanel.test.tsx` (второй тест) | `disabled[^>]*>[new]` — хрупкий regex по разметке; заменить на query по роли через Testing Library. |
| `src/features/study/components/study-toc-scroll.test.ts` (первый тест) | `TOC_SCROLL_DURATION > 0 && < 400` — тавтология. Оставить тесты `easeOutCubic` и `scrollTargetTop`. |

Итого кандидатов на удаление: 6 файлов целиком + 2 точечных удаления.
Ожидаемое сокращение: ~30 тестов из 570 (~5%), без потери покрытия бизнес-логики.

## 4. Переписать (сохранить намерение, убрать хрупкость)

| Файл | Что сделать |
|---|---|
| `src/adapters/firestore-client/achievement-commands-levelup.test.ts` | Разделить: чистое правило вынести в новый тест `src/core/use-cases/check-level-up.test.ts`; в адаптерном тесте оставить только проверку записи `updateUserProgress` и вызова `checkAchievements`. Убрать дублирование `getLevelUpRequirements`. |
| `src/adapters/firestore-client/achievement-commands.test.ts` и `state-queries.test.ts` | Устранить дубли проверок наград: в `achievement-commands.test.ts` оставить «какие награды вычислены и переданы», в `state-queries.test.ts` — «как они записаны/пересчитаны/перемещены». |
| `src/features/quiz/components/QuizSessionPanel.test.tsx` | Перейти с `renderToStaticMarkup` + regex на Testing Library: query по `getByRole("button", { name: /new/i })` и `toBeDisabled()`. |
| `src/features/study/components/study-toc.test.tsx` | Если дублирует `study-toc-model.test.tsx`, оставить только интеграционный тест прокрутки, модель вынести в model-тест. |

## 5. Добавить новые тесты (реальные пробелы)

1. **`src/core/use-cases/check-level-up.test.ts`** — чистое правило:
   - все обязательные навыки закрыты + проектов достаточно → `nextLevel`;
   - не закрыт обязательный навык → `null`;
   - не хватает проектов → `null`;
   - Senior → `null`.
   Тест должен использовать небольшие фикстуры, не импортировать `@/data`.

2. **`src/features/quiz/model/use-quiz-questions.test.tsx`** — ленивая загрузка:
   - для junior загружаются только junior + interview-вопросы;
   - для middle загружаются junior + middle + interview;
   - данные не попадают в начальный рендер (skeleton до resolve).
   Использовать `renderHook` + `vi.mock` динамических модулей.

3. **`src/composition/session-reset.test.ts`** (интеграционный):
   - после импорта composition registration срабатывает `clearUserStateCache`
   вместе с `userStateStore.disposeAll` при `resetSession()`.
   Это защищает переход, сделанный на этапе 5 рефакторинга.

4. **`src/adapters/firestore-client/state-commands.test.ts`** — контракт port:
   - `toggleSubtopic` сохраняет `nextSubtopics`, пересчитывает `totalScore`,
     начисляет кристаллы ровно один раз и не кладёт `FieldValue` в кэш;
   - `patchProgress` / `patchSettings` пишут в `users/{uid}/state/current`
     с `{ merge: true }`;
   - `buyItem` / `syncStreak` делегируются адаптерам.

5. **`src/shared/ui/Header.test.tsx`** — слот `watcher`:
   - watcher не рендерится для неавторизованного состояния;
   - рендерится для авторизованного.
   Защищает развязку `shared → features` от повторного импорта.

6. **`src/features/study/components/StudySkeleton.test.tsx`** (если нужен)
   — только если удалённый `SkillDetailSkeleton.test.tsx` защищал реальный
   контракт; иначе не добавлять.

## 6. Порядок выполнения

1. Сначала **добавить** новые тесты (§5) — покрыть новые контракты до удаления старых.
2. Затем **переписать** дубли (§4), сохраняя зелёный прогон после каждого файла.
3. Затем **удалить** хрупкие тесты (§3), сверяя, что ни один инвариант из §2 не потерян.
4. Финальная проверка: `npm run lint`, `npm run typecheck`, `npm test`,
   `npm run build`; архитектурный тест остаётся зелёным.

## 7. Метрики успеха

- Тестов: ~570 → ~540–560 (меньше, но каждый осмысленный).
- 0 тестов, проверяющих подстроки Tailwind/CSS в исходниках.
- 0 тестов-тавтологий про константы.
- 100% новых контрактов этапов 2–5 покрыты тестами.
- Golden/инвариантные тесты study-пайплайна не тронуты.

## 8. Открытые вопросы

1. Удалять ли `app-icons.test.ts` целиком или оставить только `manifest()`?
2. Нужен ли `Header.test.tsx` или достаточно архитектурного теста?
3. Стоит ли вводить coverage-порог? (Рекомендация: нет — качество важнее.)

## 9. Фактический результат

- Добавлены тесты: `check-level-up.test.ts` (чистое правило),
  `quiz-question-loader.test.ts` (ленивая загрузка по грейду, для чего
  загрузка выделена в отдельный модуль),
  `composition/session-reset.test.ts` (связка live-store + кэш адаптера),
  `state-commands.test.ts` (контракт write-порта).
- Переписаны: `achievement-commands-levelup.test.ts` (дубли доменного правила
  убраны, остались проверки адаптера), `QuizSessionPanel.test.tsx`
  (менее хрупкая проверка состояния кнопки).
- Удалены 6 файлов хрупких CSS/рендер-тестов; урезаны `app-icons.test.ts`
  и `study-toc-scroll.test.ts`.
- Тесты: было 72 файла / 570 тестов → стало 70 файлов / 558 тестов
  (+1 skipped). Инвариантные тесты study-пайплайна не тронуты.
- Проверки: `npm run lint`, `npm run typecheck`, `npm test` — зелёные.

Не сделано: отдельный `Header.test.tsx` (покрытие слоёв уже есть в
`src/architecture.test.ts`, а SSR-тест `Header` потребовал бы моков
`next/navigation` и оказался бы хрупким). Оставлен открытым вопрос про
coverage-порог.
