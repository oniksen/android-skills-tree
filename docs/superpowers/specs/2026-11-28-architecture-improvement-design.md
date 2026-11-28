# Дизайн: укрепление архитектурных границ android-skills-tree

- Дата: 2026-11-28
- Статус: черновик
- Область: структура `src/`, правила зависимостей, слой доступа к данным
- Целевой файл в репозитории (после выхода из Plan mode): `docs/superpowers/specs/2026-11-28-architecture-improvement-design.md`

## 1. Контекст

Проект заявлен как feature-модульная гексагональная (Ports & Adapters) + Clean
архитектура. Фактически слои существуют, но их границы не соблюдаются и не
проверяются автоматически.

Ключевые наблюдения:

- `src/ports/` содержит только `AuthStateProvider` и `StateRepository` с одним
  методом `subscribe()`. Запись в состояние через порты не идёт.
- `src/hooks/useCurrency.ts`, `useStreak.ts`, `useAssessments.ts`,
  `useUserSettings.ts`, `useUserProgress.ts` импортируют адаптеры напрямую
  (`@/adapters/firestore-client/*`).
- `src/lib/firestore.ts` и `src/lib/firestore-actions.ts` дублируют адаптерный
  слой, содержат доменные проверки и side effects (`checkLevelUp`,
  optimistic cache, streak, achievements).
- `src/core/domain/{scoring,weights,achievement-conditions,level-requirements}.ts`
  импортируют `@/data/*` — домен зависит от внешнего слоя и глобальных синглтонов.
- `src/shared/ui/Header.tsx` импортирует `@/features/achievements/...`,
  `src/shared/ui/skeletons/StudySkeleton.tsx` — `@/features/study/...`:
  обратная зависимость shared → feature.
- `src/shared/lib/user-state-store.ts` импортирует адаптер.
- `eslint.config.mjs` не содержит правил границ.
- У фич нет публичного API (`index.ts`); `profile` импортирует внутренности
  `achievements` и экшен `auth`.
- `src/app/(app)/tree/[slug]/category/[categoryId]/CategoryPageClient.tsx` —
  клиентская логика в app-слое.
- Вся модель данных — один документ `users/{uid}/state/current`; запись
  сериализуется клиентским `user-state-lock`.
- Клиентские данные грузятся целиком: `QuizConsole.tsx` импортирует
  `@/data/quiz-questions` (~540 KB), `study-interview-questions/junior.ts` —
  ~389 KB.

## 2. Цели

1. Сделать архитектурные границы проверяемыми в CI.
2. Свести доступ к данным к одному контракту (портам) и одному месту реализации
   (адаптерам).
3. Убрать `src/lib` как конкурирующий слой: домен → `core`, I/O → `adapters`,
   оркестрация → `core/use-cases`.
4. Сделать домен независимым от `src/data` через инжекцию данных.
5. Дать фичам изолированный публичный API.
6. Снизить риск роста `UserState` и клиентского бандла.

## 3. Не цели

- Переписывание UI или смена Next.js/Firebase.
- Полная замена Firestore.
- Редизайн доменной модели навыков/XP.
- Немедленное разбиение `UserState` на подколлекции (только подготовка и
  решение по триггеру).
- Изменение release-процесса.

## 4. Целевая структура и правила зависимостей

```
app → features → core (domain, use-cases)
                 ↑
              ports
                 ↑
             adapters
                 ↑
           composition (wiring)
shared → (никаких features)
core   → (никаких data/adapters/features/hooks/lib/app)
ports  → (только shared-типы)
```

Правила:

- `src/core/**` не импортирует `@/data`, `@/adapters`, `@/features`,
  `@/hooks`, `@/lib`, `@/app`. Внешние данные приходят параметрами use-case.
- `src/ports/**` не импортирует адаптеры и фичи; только типы из `src/types`.
- `src/adapters/**` реализует порты; не импортирует `features`, `app`, `hooks`.
- `src/shared/**` не импортирует `features` и `adapters`. Если shared-компоненту
  нужна фича — фича передаёт его через props/composition.
- `src/features/**` не импортирует `@/adapters` и чужие внутренние пути
  (`@/features/<other>/(components|model|actions)/*`); только публичный
  `@/features/<other>` (index).
- `src/app/**` — только композиция страниц; клиентские компоненты живут в фичах.
- `src/hooks/**` становится частью фич (`features/<name>/hooks`) либо
  `shared/lib` для действительно общих хуков; прямые импорты адаптеров
  запрещены.

## 5. Дизайн слоя данных

### 5.1 Порты

Расширить `src/ports/state-repository.ts` до полного контракта:

```ts
export interface StateRepository {
  subscribe(uid: string, observer: Observer<UserState>): Unsubscribe;
  get(uid: string): Promise<UserState | null>;
  ensure(uid: string): Promise<UserState>;

  patchProgress(uid: string, patch: Partial<UserProgress>): Promise<void>;
  patchAssessments(uid: string, patch: AssessmentPatch): Promise<void>;
  patchProjects(uid: string, patch: ProjectPatch): Promise<void>;
  patchSettings(uid: string, patch: Partial<UserSettings>): Promise<void>;
  patchCurrency(uid: string, patch: CurrencyPatch): Promise<void>;
  patchStreak(uid: string, patch: StreakPatch): Promise<void>;
}
```

Доменные команды (покупка, streak freeze, level-up) остаются в
`core/use-cases` и вызывают порт; адаптер не содержит бизнес-правил.

### 5.2 Composition

`createClientServices()` возвращает `Services` с полным `state`-портом.
Все хуки получают сервисы через `useServices()`; прямые импорты
`@/adapters/firestore-client/*` из хуков и фич удаляются.

### 5.3 Роспуск `src/lib/firestore*.ts`

| Сейчас | Куда |
|---|---|
| `readUserState`, `ensureUserState`, `userStatePath` | `adapters/firestore-client/state.ts` (уже там) |
| `updateUserProgress`, `reconcileAchievements` | `adapters` + вызов из use-case |
| `checkLevelUp` (домен) | `core/use-cases/check-level-up.ts` |
| `toggleProjectCompletion` | `features/projects/actions` → use-case → порт |
| `checkAchievements` | `core/use-cases/check-achievements.ts` |
| optimistic cache (`patchCachedUserState`) | `shared/lib/user-state-store` через порт/cache-адаптер |

Целевое правило: `src/lib/firestore.ts` и `src/lib/firestore-actions.ts`
удаляются; `src/lib` остаётся только для кросс-каттинг утилит
(`version`, `viewport`, `theme`, `close-target`, `layout`).

## 6. Домен и данные

- Use-cases принимают данные явно: `checkLevelUp({ levels, categories, skills, state })`.
- `scoring`, `weights`, `achievement-conditions` переводятся на параметры
  (`skills`, `categories`, `levels`), глобальные импорты `@/data` удаляются.
- `src/data` остаётся статическим контентом, но становится «внешним» слоем:
  его подключают фичи/серверные компоненты, а не домен.
- Инварианты данных продолжают проверяться data-тестами.

## 7. Изоляция фич

- Каждая фича получает `index.ts` с публичным API (компоненты, хуки, типы).
- ESLint-правило запрещает импорт внутренних путей чужих фич.
- Кросс-фичевые зависимости (`profile` → `achievements`) заменяются:
  - общий компонент переносится в `shared/ui`, либо
  - фича-владелец экспортирует его через `index.ts`.
- `CategoryPageClient` переносится в `features/tree/components`.
- `shared/ui/Header` не импортирует `AchievementUnlockWatcher`; watcher
  подключается в layout/фиче через slot/props.

## 8. Бандл и данные

- Quiz-данные грузятся по грейду (`import()`/`useMemo` по уровню) вместо
  агрегированного `allQuizQuestions` в клиентском компоненте.
- Interview Q&A остаются серверными/ленивыми.
- `study-materials.generated.ts` не попадает в клиентский бандл (уже
  контролируется тестом — сохранить).

## 9. Модель `UserState`

Краткосрочно: оставить один документ, но:

- убрать клиентскую сериализацию записи (`user-state-lock`) в пользу
  транзакций/`runTransaction` на уровне адаптера;
- централизовать optimistic patch в одном месте (порт/кэш-адаптер).

Триггер для разбиения (design decision, не реализация в этой итерации):
размер документа > 500 KB, либо > 2 конкурентных писателей, либо появление
истории событий.

## 10. Проверки и CI

1. `eslint.config.mjs`: `no-restricted-imports` по зонам (core/ports/adapters/
   shared/features/app) + запрет глубоких импортов в чужие фичи.
2. Тест-«архитектор»: скрипт, который сканирует импорты и падает на
   запрещённых рёбрах (быстрее и надёжнее в vitest).
3. `npm run lint`, `npm run typecheck`, `npm test`.
4. Метрики до/после: число прямых импортов адаптеров из features/hooks = 0;
   число нарушений слоёв = 0; размер клиентского бандла quiz-страницы.

## 11. Поэтапный план миграции

Этап 1 — правила без изменения кода:

- добавить ESLint-границы и архитектурный тест;
- зафиксировать текущие нарушения в allowlist (с датой и владельцем), чтобы
  новые не появлялись.

Этап 2 — порты и хуки:

- расширить `StateRepository`, реализовать в адаптере;
- перевести `useAssessments`, `useUserProgress`, `useUserSettings`,
  `useCurrency`, `useStreak` на `useServices().state`;
- удалить прямые импорты адаптеров из хуков.

Этап 3 — роспуск `src/lib/firestore*`:

- вынести доменные проверки в `core/use-cases`;
- вынести запись в адаптер;
- удалить файлы и обновить импорты.

Этап 4 — домен без `src/data`:

- параметризовать `scoring`/`weights`/`achievement-conditions`/
  `level-requirements`;
- обновить тесты.

Этап 5 — фичи и shared:

- `index.ts` для фич, перенос `CategoryPageClient`;
- убрать shared → features и shared → adapters;
- обновить `Header`/`StudySkeleton`.

Этап 6 — бандл и модель состояния:

- ленивая загрузка quiz-данных;
- транзакционная запись вместо клиентского lock;
- решение по разбиению `UserState` (ADR).

## 12. Риски

| Риск | Митигация |
|---|---|
| Массовые механические правки ломают поведение | Поэтапно, по одному слою, с тестами после каждого этапа |
| Домен, параметризованный данными, станет многословным | Ввести `SkillCatalog`-тип и один фабричный вход |
| ESLint-правила заблокируют легитимные импорты | Allowlist + ревью правил в PR |
| Транзакции Firestore сложнее optimistic cache | Начать с одного use-case, замерить латентность |
| Разбиение `UserState` преждевременно | Только по измеримому триггеру из §9 |

## 13. Критерии готовности

- Архитектурный тест и ESLint падают на новых нарушениях границ.
- Ни один файл в `src/features/**` и `src/hooks/**` не импортирует
  `@/adapters/**` напрямую.
- `src/lib/firestore.ts` и `src/lib/firestore-actions.ts` удалены.
- `src/core/**` не импортирует `@/data/**`.
- `src/shared/**` не импортирует `@/features/**`.
- У каждой фичи есть `index.ts`, кросс-фичевые импорты идут только через него.
- Quiz-страница не грузит данные всех грейдов одновременно.
- `npm run lint`, `npm run typecheck`, `npm test` зелёные.

## 14. Открытые вопросы

1. Оставлять `src/hooks` как слой или перенести хуки в фичи?
2. Нужен ли отдельный `SkillCatalog`-порт для статических данных или
   достаточно параметров use-case?
3. Разбивать `UserState` сейчас или ждать триггера из §9?
4. Кто владелец allowlist архитектурных нарушений и срок его обнуления?

## 15. Фактический статус реализации (2026-11-28)

Выполнено:

- **Этап 1.** Добавлены `src/architecture.test.ts`, `src/architecture.baseline.json`
  и скрипты `scripts/scan-arch-violations.mjs`, `scripts/write-arch-baseline.mjs`.
  Тест сравнивает текущие нарушения с baseline: новые рёбра запрещены,
  существующие постепенно убираются (ratchet). `import type` не считается
  нарушением.
- **Этап 2.** Введён порт `StateCommands` (`src/ports/state-commands.ts`),
  реализованный адаптером `state-commands.ts` и подключённый через
  `createClientServices()`. Все хуки (`useAssessments`, `useUserProgress`,
  `useUserSettings`, `useCurrency`, `useStreak`, `useAchievements`,
  `useSkillDetail`) и `ProjectCard`/`LevelUpHandler` теперь используют
  `useServices().commands`. Транзакция `toggleSubtopic` перенесена из хука
  в адаптер.
- **Этап 3.** `src/lib/firestore.ts` и `src/lib/firestore-actions.ts` удалены.
  Их содержимое разделено: запросы/реконсиляция → `state-queries.ts`,
  команды → `achievement-commands.ts`, чистое правило повышения уровня →
  `src/core/use-cases/check-level-up.ts` (данные инжектируются). Тесты
  перенесены в `src/adapters/firestore-client/`.
- **Этап 5.** У всех фич появились `index.ts`. `shared/ui/Header` больше не
  импортирует фичу: `AchievementUnlockWatcher` передаётся как prop из
  `(app)/layout.tsx`. `StudySkeleton` и `CategoryPageClient` перенесены в
  фичи. `shared/lib/user-state-store` больше не импортирует адаптер —
  сброс кэша регистрируется в `src/composition/session-reset.ts`.
  Фичи `auth`/`quiz` получают server-side зависимости через
  `src/composition/server-services.ts`.
- **Этап 6 (частично).** Quiz-данные загружаются лениво по грейду через
  `src/features/quiz/model/use-quiz-questions.ts` (динамические `import()`),
  вместо статического импорта ~540 KB в клиентском бандле. Запись в
  Firestore использует транзакции в адаптерах. Разбиение `UserState`
  не выполнялось — нет измеримого триггера из §9.

Частично выполнено (Этап 4):

- `checkLevelUpEligibility` уже получает `levels/categories/skills` параметрами.
- Остальные доменные модули (`scoring`, `weights`, `achievement-conditions`,
  `level-requirements`, `roadmap-graph`, `currency`) всё ещё импортируют
  `@/data`. Это 29 известных рёбер, зафиксированных в
  `src/architecture.baseline.json`; новые рёбра `core → data` запрещены
  архитектурным тестом. Полная параметризация потребует массового
  обновления вызовов и тестов и вынесена в отдельный проход.

Проверки: `npm run lint`, `npm run typecheck`, `npm test` (570 тестов),
`npm run build` — зелёные. Архитектурный тест: новых нарушений нет.
