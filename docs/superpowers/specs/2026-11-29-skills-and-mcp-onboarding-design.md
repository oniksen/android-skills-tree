# Дизайн: подключение скиллов и MCP к существующему окружению агента

- Дата: 2026-11-29
- Статус: реализовано
- Область: конфигурация OpenCode (глобальная и проектная), скиллы, инструменты исследования дизайна
- Связанные файлы: `AGENTS.md`, `opencode.json` (корень репозитория), `~/.config/opencode/opencode.jsonc`
- Источник истины по OpenCode V2: <https://opencode.ai/docs/config>, <https://opencode.ai/docs/mcp-servers>, <https://opencode.ai/docs/skills>

## 1. Контекст

Инструменты для исследования дизайна уже подключены в этой сессии из трёх источников:

1. **Проектный конфиг** `opencode.json` в корне репозитория — локальные MCP `uibeats`,
   `godui`, `shadcn`, `playwright`, `web-stylebook`, `serena`, `memory` и remote MCP `motion`.
   Все с `disabled: false`. Именно здесь живут инструменты дизайн-исследования, и именно
   этот файл должен меняться, когда инструмент нужен только этому проекту.
2. **Глобальный конфиг** `C:\Users\barda\.config\opencode\opencode.jsonc` — `plugins`
   (superpowers из git) и `mcp.servers`: `context7` (remote), `github` (local, токен через
   `{env:...}`), `chrome-devtools`, `android-toolkit`, `mobile-mcp`, а также отключённый
   `postman` и `playwright` с `disabled: true`.
3. **Харнес** — MCP `browser` и скилл `browser` поставляются средой, в конфигах не прописаны.

Скиллы плагинов лежат в `~/.config/opencode/postman-plugin/skills/*/SKILL.md` и в npm-кэше
пакета superpowers. Проектного `.opencode/` нет; проектные правила находятся в `AGENTS.md`,
а `CLAUDE.md` — это всего лишь `@AGENTS.md` (поэтому правится только `AGENTS.md`).

Важный нюанс приоритетов: `playwright` описан и в глобальном (`disabled: true`), и в проектном
конфиге (`disabled: false`). При совпадении имён конфиг более высокого приоритета **полностью
заменяет** объект сервера, поэтому в этом проекте `playwright` включён.

Проблема: процесс подключения новых скиллов и MCP нигде не зафиксирован. Из-за этого существуют
риски дублирования уже подключённых инструментов, записи секретов в конфиг, использования
устаревших полей конфигурации и выдумывания имён инструментов без проверки каталога.

## 2. Цели

1. Зафиксировать воспроизводимый процесс подключения нового MCP-сервера и нового скилла
   к уже существующему окружению.
2. Дать единый инвентарь того, что уже подключено, и указать источник каждого инструмента.
3. Исключить дублирование инструментов и конфликты имён/ID.
4. Исключить попадание секретов в конфиг и в репозиторий.
5. Связать инструменты исследования дизайна с рабочим процессом проекта через `AGENTS.md`.

## 3. Не цели

- Переподключать уже работающие серверы — все инструменты из §4 уже доступны.
- Хранить API-ключи и токены в конфигах или в репозитории.
- Мигрировать глобальный конфиг (в том числе устаревшее поле `env`) в рамках этой задачи.
- Менять код приложения, зависимости или release-процесс.

## 4. Инвентарь текущего состояния

| Инструмент | Источник | Тип | Состояние |
| --- | --- | --- | --- |
| `web-stylebook` | `opencode.json` (проект) | local MCP (`npx -y web-stylebook-mcp@latest`) | включён |
| `uibeats` | `opencode.json` (проект) | local MCP (`npx -y @uibeats/mcp`) | включён |
| `godui` | `opencode.json` (проект) | local MCP (`npx -y @godui/mcp@latest`) | включён |
| `shadcn` | `opencode.json` (проект) | local MCP (`npx shadcn@latest mcp`) | включён |
| `motion` | `opencode.json` (проект) | remote MCP (`https://mcp.motion.dev`) | включён |
| `playwright` | `opencode.json` (проект) | local MCP | включён (перекрывает глобальный `disabled: true`) |
| `serena` | `opencode.json` (проект) | local MCP (uvx, absolute path, timeout 120s) | включён |
| `memory` | `opencode.json` (проект) | local MCP (`MEMORY_FILE_PATH` через `environment`) | включён |
| `context7` | глобальный `opencode.jsonc` | remote MCP | подключён |
| `github` | глобальный `opencode.jsonc` | local MCP | подключён, токен через `{env:GITHUB_PERSONAL_ACCESS_TOKEN}` |
| `chrome-devtools` | глобальный `opencode.jsonc` | local MCP | подключён |
| `android-toolkit` | глобальный `opencode.jsonc` | local MCP | подключён, PowerShell-обёртка с Android-переменными |
| `mobile-mcp` | глобальный `opencode.jsonc` | local MCP | подключён, Android-переменные |
| `postman` | глобальный `opencode.jsonc` | local MCP | `disabled: true` |
| `browser` | харнес | MCP + скилл | подключён |
| postman-скиллы | `~/.config/opencode/postman-plugin/skills/` | скиллы | доступны |
| superpowers-скиллы | git-плагин `superpowers` | скиллы | доступны |

## 5. Принципы (инварианты)

- **Источник истины.** Пользовательские сервисы — в конфигах OpenCode (глобальном или
  проектном); `browser` — у харнеса. Один и тот же инструмент не определяется в двух местах
  без намерения переопределить настройки.
- **Область.** Глобальный конфиг `~/.config/opencode/opencode.json(c)` — для сервисов, нужных
  во всех проектах. Проектный `opencode.json(c)` или `.opencode/opencode.json(c)` — для того,
  что должно поехать вместе с репозиторием. OpenCode ищет конфиги от текущей директории до
  корня файловой системы: сначала прямые `opencode.json(c)`, затем `.opencode/opencode.json(c)`;
  `.opencode`-конфиг перекрывает прямой. Системный конфиг (`%ProgramData%\opencode` на Windows)
  имеет наивысший приоритет.
- **Переопределение.** При совпадении имён серверов конфиг более высокого приоритета заменяет
  объект сервера целиком (см. `playwright` в §1). Для разных подключений используйте разные имена.
- **Уникальность.** Имя MCP-сервера должно быть уникальным после нормализации: OpenCode называет
  инструменты `<server>_<tool>`, заменяя символы, не являющиеся буквами, цифрами, `_` и `-`, на `_`.
- **Секреты.** Только `{env:NAME}` или `{file:path}` в конфиге; для удалённых серверов
  предпочтительнее OAuth через `/mcps`. `$NAME` в JSON-строках не раскрывается.
- **Отключение.** Временно ненужный сервер помечается `disabled: true`, а не удаляется.
- **Перезагрузка.** Изменения конфига применяются автоматически; для полной перезагрузки —
  `/reload`. Просить перезапуск OpenCode не нужно.
- **Проверка имён.** Перед вызовом незнакомого инструмента найти его через `search` в Code Mode
  и использовать точный путь из каталога; имена tools не выдумываются.
- **Приоритет инструкций.** Правила `AGENTS.md` главнее рекомендаций скиллов и MCP.

## 6. Процесс подключения MCP-сервера

1. **Выбрать область.** Для всех проектов: `opencode mcp add <name> --global ...` или правка
   `~/.config/opencode/opencode.jsonc`. Только для этого проекта: команда без `--global`
   или правка `opencode.json` / `.opencode/opencode.jsonc` в корне репозитория.
2. **Выбрать транспорт.** Удалённый сервер — абсолютный URL Streamable HTTP, OAuth включён по
   умолчанию. Локальный — команда, которую OpenCode запускает через stdio.
3. **Проверить имя.** Короткое имя, уникальное после нормализации, без конфликта с уже
   подключёнными серверами (см. инвентарь §4).
4. **Добавить через CLI** (предпочтительно — сохраняет остальные настройки конфига):

   ```sh
   # remote сервер
   opencode mcp add context7 --url https://mcp.context7.com/mcp
   # для всех проектов
   opencode mcp add context7 --global --url https://mcp.context7.com/mcp
   # локальный сервер
   opencode mcp add everything -- npx -y @modelcontextprotocol/server-everything
   # переменные окружения — повторяемым флагом --env
   opencode mcp add everything --env LOG_LEVEL=info -- npx -y @modelcontextprotocol/server-everything
   opencode mcp list
   ```

5. **Или вручную в JSONC** (V2-формат: серверы лежат под `mcp.servers`, не напрямую под `mcp`):

   ```jsonc
   {
     "$schema": "https://opencode.ai/config.json",
     "mcp": {
       "servers": {
         "my-server": {
           "type": "local",
           "command": ["npx", "-y", "example-mcp-server"],
           "environment": { "MCP_API_KEY": "{env:MCP_API_KEY}" },
           "disabled": false
         }
       }
     }
   }
   ```

   Для удалённого сервера: `"type": "remote"`, `"url": "https://.../mcp"`, при необходимости
   `"oauth": false` и `"headers": { "Authorization": "Bearer {env:MCP_API_KEY}" }`.
   В V2 поле окружения называется `environment` (не `env`); `disabled` — вместо `enabled`.

6. **Авторизация.** Если `opencode mcp list` показывает `needs authentication`, открыть
   `/mcps`, выбрать сервер и войти через браузер. Не запускать `opencode mcp auth` через
   shell-инструмент: интерактивная ссылка может потеряться в фоновом выводе. Токен OAuth
   хранится вне конфига; `opencode mcp logout <name>` — для повторного входа.
7. **Проверка.**
   - `opencode mcp list` → статус `connected`;
   - `search` в Code Mode → инструменты сервера видны в каталоге;
   - один read-only вызов для подтверждения ответа.
   Сервер считается подключённым только после `connected`, а не после записи в конфиг.
8. **Документирование.** Добавить строку в таблицу инвентаря (§4); если сервер меняет
   поведение агента — обновить `AGENTS.md`.
9. **Откат.** `"disabled": true` → при необходимости удалить запись из того же конфига,
   где она была добавлена.

### Windows-особенности

- Использовать `npx -y` для локальных серверов; `@latest` упрощает обновление, но снижает
  воспроизводимость — фиксируйте версию, если это критично.
- Переменные для Android задаются через `environment` / `{env:...}`; пример обёртки через
  PowerShell уже есть в глобальном конфиге (`android-toolkit`), в JSONC обратные слеши
  экранируются `\\`.
- Для медленных серверов поднять `mcp.timeout.startup` или per-server `timeout` (как у
  `serena`: 120 с); для старых серверов выставить `"protocol": "legacy"`, чтобы пропустить
  probing нового протокола.

## 7. Процесс подключения скилла

1. **Выбрать область.** Проектный скилл: `.opencode/skills/<skill-id>/SKILL.md` (коммитится
   вместе с кодом). Глобальный: `~/.config/opencode/skills/<skill-id>/SKILL.md`.
   Совместимые источники: `.claude/skills`, `.agents/skills` (глобальные и проектные).
   Дополнительные каталоги или HTTP-каталоги задаются массивом `skills` в конфиге.
2. **Определить ID.** ID выводится из пути, не из frontmatter `name`; регистр важен.
   Рекомендуется нижний kebab-case (`design-research`), совпадающий с именем каталога.
   Избегайте дублей ID: при конфликте побеждает источник с более высоким приоритетом
   (проектный `.opencode/skills` — выше глобального).
3. **Написать `SKILL.md`** с frontmatter `name` и особенно `description` — без `description`
   скилл не рекламируется модели и не будет найден автоматически:

   ```markdown
   ---
   name: Design Research
   description: Find design references and prepare a style direction before building UI
   ---

   ## Workflow
   1. Call `start_ui_design` with the product context.
   2. Search design references and pick one to study.
   3. Report the chosen direction and its tradeoffs.
   ```

   `metadata.opencode/autoinvoke: false` скрывает скилл из списка модели, но оставляет его
   доступным для явной загрузки по ID.
4. **Положить рядом вспомогательные файлы** (`references/`, `scripts/`, шаблоны). Пути внутри
   скилла относительны каталога с `SKILL.md`.
5. **Проверить.** Скилл появился в списке доступных, загружается по точному ID через
   `skill`, триггерится на целевую задачу; проверить `permissions` для действия `skill` и
   отсутствие более позднего скилла с тем же ID.
6. **Документирование.** Добавить скилл в инвентарь (§4) и, если он меняет рабочий процесс
   проекта, в `AGENTS.md`.

## 8. Интеграция инструментов исследования дизайна

Все инструменты ниже уже подключены — через проектный/глобальный конфиг или харнес. Новые
записи в конфигах для них не нужны. Управление доступом — через `permissions` / `policies`,
а не через повторное объявление сервера.

| Задача | Инструмент |
| --- | --- |
| Направление стиля, референсы, фото-план, must-haves страницы | `web-stylebook.start_ui_design`, `recommend_design_direction`, `compare_design_directions`, `search_design_references`, `get_design_reference` |
| Токены и `DESIGN.md` | `web-stylebook.compose_design_tokens` |
| Принципы, UX-решения, состояния экрана | `get_design_principle_plan`, `get_ux_principle_plan`, `get_ui_state_plan` |
| Аудит готовой страницы | `audit_page_structure`, `audit_copy`, `get_design_audit_plan`, `validate_design_audit_result`, `compare_page_revisions` |
| Улучшение существующего UI | `get_design_improvement_plan` → правка → `validate_design_improvement_result` |
| Анимированные React-компоненты | `uibeats.search_components` → `get_component` → `get_install_command` |
| Анимации, переходы, Motion API | MCP `motion` (`search-motion-docs`, `insert-motion-component`) и скилл `motion` |
| UI-примитивы и фоны | `shadcn.get_add_command_for_items`, `godui.get_component` |
| Живая страница, консоль, responsive, мобильное приложение | скилл/инструменты `browser`, `chrome-devtools`, `playwright`, `mobile-mcp` |
| Актуальная документация библиотек | `context7.query-docs` |

Обязательный маршрут по `AGENTS.md`: `start_ui_design` перед написанием UI → после сборки
`audit_page_structure` и `audit_copy` → `get_design_audit_plan` → `validate_design_audit_result`
с реальными доказательствами (отсутствие доказательств — `NOT_VERIFIED`, а не `PASS`).

## 9. Чеклист проверки

- [ ] Имя сервера уникально после нормализации; ID скилла не конфликтует с другим источником.
- [ ] Секреты заданы через `{env:...}` / `{file:...}` или OAuth; в конфиге и репозитории их нет.
- [ ] Для удалённого сервера OAuth или явный `oauth: false` с заголовком через env.
- [ ] Временно неиспользуемый сервер помечен `disabled: true`, а не удалён.
- [ ] `opencode mcp list` показывает `connected`; инструменты найдены через `search`.
- [ ] У скилла есть `description`, он загружается по точному ID и не скрыт `autoinvoke: false`.
- [ ] Инвентарь (§4) и `AGENTS.md` обновлены, если поведение агента изменилось.
- [ ] При правках кода проекта: `npm run lint`, `npm run typecheck`, `npm test`
      (изменения только в документации — не применяется).

## 10. Типичные поломки

| Симптом | Причина | Что делать |
| --- | --- | --- |
| Сервер не подключается | ошибка команды, долгий старт, старый протокол | проверить `command`, поднять `timeout.startup`, выставить `protocol: legacy` |
| `needs authentication` | удалённый сервер ждёт OAuth | `/mcps` → выбрать сервер → войти; не `mcp auth` через shell |
| Инструмент не виден агенту | неверное имя, `permissions` запрещает, Code Mode группирует инструменты | найти через `search`, проверить `<server>_<tool>` и правила `permissions` |
| Скилл не триггерится | нет `description`, `autoinvoke: false`, конфликт ID, deny в `permissions` | проверить frontmatter, приоритет источника и права |
| Переменная окружения пустая | `$NAME` вместо `{env:NAME}` или поле `env` вместо `environment` | использовать V2-форму `{env:NAME}` и поле `environment` |
| Правка конфига не подействовала | конфиг не перезагрузился | `/reload`; перезапуск OpenCode не нужен |
| Настройки сервера «не применяются» | другой конфиг перекрыл объект сервера с тем же именем | проверить приоритеты конфигов (§5), при необходимости переименовать сервер |

## 11. Открытые пункты и принятые решения

- **Решение:** документ живёт в репозитории как spec, короткая маршрутизация добавлена в
  `AGENTS.md`; `CLAUDE.md` не трогается, так как является алиасом.
- **Решение:** конфиги не изменялись — все инструменты исследования дизайна уже подключены
  через `opencode.json`, глобальный конфиг или харнес. Дублирование создало бы конфликтующие копии.
- **Открытый пункт:** в глобальном конфиге серверы `github` и `mobile-mcp` используют
  устаревшее поле `env`; V2 ожидает `environment`. Миграция не выполнялась в рамках этой
  задачи и требует отдельной проверки работоспособности токенов.
- **Открытый пункт:** `postman` в глобальном конфиге остаётся отключённым; `playwright`
  включён проектным конфигом, несмотря на `disabled: true` в глобальном, — при изменении
  приоритетов это поведение может измениться, поэтому имена серверов следует держать уникальными.
