import json, re, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = "/Users/oniksen/Downloads/android_kotlin_interview_roadmap_v1.3.0_tagged.json"
data = json.load(open(JSON_PATH))

def q(s):
    return json.dumps(s, ensure_ascii=False)

def write(path, content):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "w").write(content)
    print("wrote", path)

# ---------------------------------------------------------------- themes
GRADE_ORDER = {"junior": 1, "middle": 2, "senior": 3}
THEMES = {}
for g in data["grades"]:
    for th in g["themes"]:
        THEMES[th["id"]] = {**th, "grade": g["id"], "track": "core"}
TRACKS = {}
for t in data["specialization_tracks"]:
    TRACKS[t["id"]] = t
    for lvl in t["levels"]:
        for th in lvl["themes"]:
            THEMES[th["id"]] = {**th, "grade": lvl["grade"], "track": t["id"]}

# ---------------------------------------------------------------- source skills
def extract_skill_blocks(path):
    txt = open(os.path.join(ROOT, path)).read()
    parts = re.split(r'\n  \{\n', txt)
    blocks = []
    for part in parts[1:]:
        body = part.rsplit("\n  },", 1)
        if len(body) != 2:
            continue
        blocks.append(body[0])
    return blocks

def clean_block(block):
    lines = [l for l in block.split("\n") if not re.match(r'\s+(studyMaterial|studyAnchor):', l)]
    return "\n".join(lines)

SKILL_SOURCES = {
    "junior": "src/data/skills/junior.ts",
    "middle": "src/data/skills/middle.ts",
    "strong-middle": "src/data/skills/strong-middle.ts",
    "senior": "src/data/skills/senior.ts",
}
BLOCKS = {g: [clean_block(b) for b in extract_skill_blocks(p)] for g, p in SKILL_SOURCES.items()}

def id_of(block):
    return re.search(r'id: "([^"]+)"', block).group(1)
def cat_of(block):
    return re.search(r'categoryId: "([^"]+)"', block).group(1)
def sort_of(block):
    return int(re.search(r'sortOrder: (\d+)', block).group(1))
def name_of(block):
    return re.search(r'name: "([^"]+)"', block).group(1)

EXISTING = {g: [(id_of(b), cat_of(b), sort_of(b), name_of(b)) for b in blocks] for g, blocks in BLOCKS.items()}

# ---------------------------------------------------------------- new gap skills
NEW_SKILLS = {
    "junior-data-paging": {
        "categoryId": "junior-data", "theme": "junior.pagination", "sortOrder": 9,
        "name": "Paging Basics",
        "description": "Пагинация ленточных списков: PagingSource, PagingConfig, LoadState и интеграция с RecyclerView и Compose.",
        "subtopics": ["Зачем нужна пагинация", "PagingSource и PagingData", "PagingConfig: pageSize и prefetchDistance", "LoadState: loading, error и end", "UI-интеграция Paging", "Ошибки и retry"],
        "difficulty": "medium",
    },
    "junior-tools-communication": {
        "categoryId": "junior-tools", "theme": "junior.project_experience", "sortOrder": 6,
        "name": "Инженерная коммуникация",
        "description": "Работа с задачей, code review, вопросы команде, оценка и документирование решений.",
        "subtopics": ["Git-ветки и code review", "Работа с задачей и требованиями", "Вопросы и уточнения у команды", "Оценка задачи и декомпозиция", "Документирование решений", "Разбор инцидентов"],
        "difficulty": "easy",
    },
    "middle-kotlin-jvm": {
        "categoryId": "middle-kotlin", "theme": "middle.jvm_runtime", "sortOrder": 9,
        "name": "JVM Runtime",
        "description": "JVM memory model, сборка мусора, байткод, JIT и стоимость Java-структур в Kotlin-приложении.",
        "subtopics": ["JVM memory model: heap и stack", "Garbage Collector basics", "Байткод и JIT", "Kotlin/JVM interop и платформенные типы", "Java-коллекции и их стоимость", "Профилирование JVM-приложений"],
        "difficulty": "hard",
    },
    "middle-arch-algorithms": {
        "categoryId": "middle-arch", "theme": "middle.cs_algorithms", "sortOrder": 7,
        "name": "Алгоритмы и паттерны",
        "description": "Практическая сложность алгоритмов, структуры данных и паттерны проектирования в Android-коде.",
        "subtopics": ["Сложность O() и выбор структуры", "Hash map и коллизии", "Деревья и графы на практике", "Сортировки и поиск", "Паттерны проектирования в Android", "Trade-offs алгоритмических решений"],
        "difficulty": "hard",
    },
    "middle-components-internals": {
        "categoryId": "middle-components", "theme": "middle.android_internals", "sortOrder": 8,
        "name": "Android Internals",
        "description": "Процессы приложения, Binder, Main Looper и управление памятью на уровне платформы.",
        "subtopics": ["Процессы приложения и Zygote", "Binder и IPC", "Main Looper и MessageQueue", "Память процесса Android", "Взаимодействие с системными сервисами", "Диагностика через adb и dumpsys"],
        "difficulty": "hard",
    },
    "middle-ui-accessibility": {
        "categoryId": "middle-ui", "theme": "middle.adaptive_accessibility", "sortOrder": 9,
        "name": "Adaptive UI и Accessibility",
        "description": "Semantics, TalkBack, адаптивные layout, multi-window, foldables, локализация и RTL.",
        "subtopics": ["Semantics и content description", "TalkBack и навигация", "Размеры, контраст и touch targets", "Адаптивные layout и размеры экрана", "Multi-window и foldables", "Локализация и RTL"],
        "difficulty": "medium",
    },
    "middle-arch-system-design": {
        "categoryId": "middle-arch", "theme": "middle.system_design", "sortOrder": 8,
        "name": "System Design",
        "description": "Проектирование мобильной системы: требования, границы компонентов, протоколы, offline и trade-offs.",
        "subtopics": ["Требования и ограничения системы", "Компоненты и границы сервисов", "Клиент-серверный протокол и API", "Offline и синхронизация", "Масштабирование и отказоустойчивость", "Trade-offs и обоснование решения"],
        "difficulty": "hard",
    },
    "middle-tools-ownership": {
        "categoryId": "middle-tools", "theme": "middle.debugging_ownership", "sortOrder": 9,
        "name": "Debugging и Ownership",
        "description": "Владение функциональностью от требования до релиза, code review, production-инциденты и метрики.",
        "subtopics": ["Владение фичей от требования до релиза", "Code review и качество кода", "Диагностика production-инцидентов", "Метрики и логирование", "Коммуникация с командой и продуктом", "Технический долг и приоритизация"],
        "difficulty": "medium",
    },
    "middle-tools-ondevice-ai": {
        "categoryId": "middle-tools", "theme": "middle.on_device_ai", "sortOrder": 10,
        "name": "On-device AI и ML",
        "description": "Локальный инференс, ML Kit, LiteRT, ограничения памяти и приватность AI-фичи.",
        "subtopics": ["On-device vs cloud inference", "ML Kit и готовые модели", "LiteRT/TFLite и интеграция модели", "Размер, память и загрузка модели", "Приватность и разрешения", "AI-фича в архитектуре приложения"],
        "difficulty": "hard",
    },
    "senior-platform-background": {
        "categoryId": "senior-platform", "theme": "senior.background_execution", "sortOrder": 9,
        "name": "Background Execution",
        "description": "Ограничения фоновой работы ОС, WorkManager, foreground services, Doze и энергопотребление.",
        "subtopics": ["Ограничения фоновой работы ОС", "WorkManager и JobScheduler", "Foreground services и уведомления", "Doze и App Standby", "Энергопотребление и battery budgets", "Надёжность фоновых сценариев"],
        "difficulty": "hard",
    },
    "senior-data-pagination": {
        "categoryId": "senior-data", "theme": "senior.pagination", "sortOrder": 5,
        "name": "Pagination at Scale",
        "description": "Курсорная и offset-пагинация, согласованность страниц, конкурентные обновления и масштабирование.",
        "subtopics": ["Курсорная и offset-пагинация", "Согласованность страниц", "Конкурентные обновления", "Инвалидация и merge стратегии", "Масштабирование на больших данных", "Тестирование пагинации"],
        "difficulty": "hard",
    },
    "senior-arch-leadership": {
        "categoryId": "senior-arch", "theme": "senior.leadership", "sortOrder": 6,
        "name": "Technical Leadership",
        "description": "Техническое лидерство, менторство, архитектурные решения и развитие инженерной культуры.",
        "subtopics": ["Техническое лидерство и влияние", "Менторство и code review", "Принятие архитектурных решений", "Коммуникация trade-offs", "Ownership и ответственность за результат", "Развитие инженерной культуры"],
        "difficulty": "hard",
    },
    "senior-arch-product-evolution": {
        "categoryId": "senior-arch", "theme": "senior.product_evolution", "sortOrder": 7,
        "name": "Product Evolution",
        "description": "Эволюция продукта и платформы, обратная совместимость, миграции и стратегия развития API.",
        "subtopics": ["Эволюция продукта и платформы", "Обратная совместимость", "Миграции и deprecation", "Продуктовые метрики и техдолг", "Кросс-командные зависимости", "Стратегия развития API"],
        "difficulty": "hard",
    },
    "senior-platform-ai-product": {
        "categoryId": "senior-platform", "theme": "senior.ai_product_engineering", "sortOrder": 10,
        "name": "AI Product Engineering",
        "description": "AI-фичи на клиенте, эксперименты, телеметрия, приватность и гибридный on-device/cloud инференс.",
        "subtopics": ["AI-фичи и пользовательская ценность", "Клиентская AI-архитектура", "Эксперименты и feature flags", "Телеметрия и оценка качества", "Приватность и стоимость инференса", "Гибридные on-device/cloud сценарии"],
        "difficulty": "hard",
    },
}

# ---------------------------------------------------------------- curriculum map
M = {
    "junior.cs_oop": ["junior-osnovy-perem","junior-osnovy-tipy","junior-osnovy-uslov","junior-osnovy-cikly","junior-osnovy-funkc","junior-osnovy-oop"],
    "junior.cs_structures": ["junior-osnovy-coll","junior-osnovy-oshibki","junior-osnovy-algo"],
    "junior.kotlin_core": ["junior-kotlin-sintaks","junior-kotlin-null","junior-kotlin-data","junior-kotlin-properties","junior-kotlin-object","junior-kotlin-ext","junior-kotlin-lambda","junior-kotlin-hof","junior-kotlin-scope","junior-kotlin-enum","junior-kotlin-sealed","junior-kotlin-packages","junior-kotlin-generics"],
    "junior.jvm_basics": ["junior-async-thread"],
    "junior.concurrency": ["junior-async-handler","junior-async-looper","junior-async-coroutines","junior-async-dispatchers","junior-async-suspend","junior-async-flow"],
    "junior.android_components": ["junior-android-manifest","junior-android-context","junior-android-lifecycle","junior-android-intent","junior-android-permissions","junior-android-task","junior-android-toast","junior-android-notifications"],
    "junior.view_system": ["junior-android-layouts","junior-android-view","junior-ui-textview","junior-ui-button","junior-ui-imageview","junior-ui-edittext","junior-ui-linear","junior-ui-constraint","junior-ui-viewbinding","junior-ui-recyclerview"],
    "junior.compose": ["junior-ui-compose-basics"],
    "junior.architecture": ["junior-arch-mvc","junior-arch-mvp","junior-arch-mvvm","junior-arch-livedata","junior-arch-viewmodel","junior-arch-repository","junior-arch-udf","junior-arch-di"],
    "junior.navigation_state": ["junior-nav-fragment","junior-nav-navigation","junior-nav-service","junior-nav-broadcast","junior-nav-content-provider","junior-arch-uistate"],
    "junior.networking": ["junior-data-json","junior-data-http","junior-data-retrofit","junior-data-dto"],
    "junior.persistence": ["junior-data-shared","junior-data-files","junior-data-sqlite","junior-data-room"],
    "junior.pagination": ["junior-data-paging"],
    "junior.testing": ["junior-test-junit","junior-test-espresso","junior-test-mockk"],
    "junior.debugging": ["junior-tools-logcat","junior-tools-adb","junior-android-main-thread"],
    "junior.build_git": ["junior-android-studio","junior-android-project","junior-android-gradle","junior-android-resources","junior-tools-build","junior-tools-dependencies"],
    "junior.security": ["junior-android-security"],
    "junior.adaptive_accessibility": ["junior-ui-style","junior-ui-dimensions"],
    "junior.project_experience": ["junior-tools-communication","junior-tools-git"],

    "middle.kotlin_advanced": ["middle-kotlin-generics","middle-kotlin-collections","middle-kotlin-delegation","middle-kotlin-inline","middle-kotlin-reified","middle-kotlin-dsl","middle-kotlin-contracts","strong-kotlin-inline","strong-kotlin-reified","strong-kotlin-contracts","strong-kotlin-delegation","strong-kotlin-dsl","strong-kotlin-reflection","strong-kotlin-kclass","strong-kotlin-value"],
    "middle.jvm_runtime": ["middle-kotlin-jvm","middle-kotlin-java-interop"],
    "middle.cs_algorithms": ["middle-arch-algorithms","strong-arch-solid"],
    "middle.coroutines_flow": ["middle-coroutines-scope","middle-coroutines-structured","middle-coroutines-supervisor","middle-coroutines-exception","middle-coroutines-flow","middle-coroutines-stateflow","middle-coroutines-sharedflow","middle-coroutines-channels","middle-coroutines-repeat","strong-flow-shared","strong-flow-state","strong-flow-buffer","strong-flow-conflate","strong-flow-select","strong-flow-channels","strong-flow-actor"],
    "middle.android_lifecycle_background": ["middle-components-lifecycle","middle-components-fragment","middle-components-death","middle-components-services","middle-components-broadcast","middle-components-provider","middle-data-workmanager"],
    "middle.android_internals": ["middle-components-internals"],
    "middle.view_rendering": ["middle-ui-measure","middle-ui-recyclerview","middle-ui-animations"],
    "middle.compose_advanced": ["middle-ui-compose","middle-ui-state","middle-ui-remember","middle-ui-sideeffects","middle-ui-navcompose","strong-compose-composition","strong-compose-recomposition","strong-compose-snapshot","strong-compose-stability","strong-compose-derived","strong-compose-layouts"],
    "middle.architecture_modularization": ["middle-arch-mvvm","middle-arch-mvi","middle-arch-udf","middle-arch-state","middle-arch-usecase","middle-arch-repository","middle-di-hilt","middle-di-dagger","middle-di-modules","middle-di-scopes","middle-di-inject","middle-di-provides","middle-di-binds","middle-di-koin","strong-arch-clean","strong-arch-feature","strong-arch-multi","strong-arch-ddd","strong-arch-convention-plugins"],
    "middle.network_resilience": ["middle-networking-okhttp","middle-networking-retrofit","middle-networking-converters","middle-networking-errors","middle-networking-upload","middle-networking-download","middle-networking-websocket","middle-networking-cert","middle-networking-graphql"],
    "middle.database_offline": ["middle-data-room","middle-data-migration","middle-data-datastore","middle-data-caching","middle-data-offline","strong-data-proto","strong-data-sync","strong-data-conflict"],
    "middle.pagination": ["middle-data-paging","strong-data-remote"],
    "middle.testing_strategy": ["middle-test-unit","middle-test-coroutines","middle-test-repository","middle-test-viewmodel","middle-test-ui"],
    "middle.performance": ["middle-tools-profiler","strong-perf-jank","strong-perf-startup","strong-perf-memory","strong-perf-macro","strong-perf-baseline"],
    "middle.security": ["strong-security-keystore","strong-security-encryption","strong-security-ssl","strong-security-biometric"],
    "middle.gradle_ci": ["middle-tools-gitflow","middle-tools-kts","middle-tools-r8","middle-tools-proguard","middle-tools-crashlytics","middle-tools-google-play-services","middle-tools-lint","strong-arch-java-migration"],
    "middle.adaptive_accessibility": ["middle-ui-accessibility"],
    "middle.system_design": ["middle-arch-system-design"],
    "middle.debugging_ownership": ["middle-tools-ownership"],
    "middle.legacy": ["middle-legacy-android-code"],
    "middle.on_device_ai": ["middle-tools-ondevice-ai"],

    "senior.kotlin_api_abi": ["senior-kotlin-compiler","senior-kotlin-reflection","senior-kotlin-annotations","senior-kotlin-multiplatform"],
    "senior.jvm_performance": ["senior-kotlin-memory","senior-kotlin-perf","senior-perf-memory"],
    "senior.cs_concurrency": ["senior-concurrency-internals","senior-concurrency-dispatchers","senior-concurrency-statemachine","senior-concurrency-atomic","senior-concurrency-sharedflow"],
    "senior.android_platform": ["senior-platform-art","senior-platform-binder","senior-platform-zygote","senior-platform-ams","senior-platform-wms","senior-platform-package","senior-platform-looper"],
    "senior.background_execution": ["senior-platform-background","senior-perf-battery"],
    "senior.compose_runtime": ["senior-compose-compiler","senior-compose-slot","senior-compose-recomposer","senior-compose-snapshot"],
    "senior.architecture_system_design": ["senior-arch-ddd","senior-arch-event","senior-arch-cqrs","senior-arch-scalability","senior-arch-bounded","senior-di-dagger","senior-di-graph","senior-di-scopes"],
    "senior.data_resilience": ["senior-data-room","senior-data-query","senior-data-multi","senior-data-sync","senior-networking-http2","senior-networking-http3","senior-networking-grpc","senior-networking-tls","senior-networking-cert"],
    "senior.pagination": ["senior-data-pagination"],
    "senior.performance": ["senior-perf-anr","senior-perf-framemetrics"],
    "senior.testing_quality": ["senior-test-contract","senior-test-integration","senior-test-mutation","senior-test-snapshot"],
    "senior.security": ["senior-security-owasp","senior-security-encryption","senior-security-root","senior-security-tamper","senior-security-leak"],
    "senior.build_release": ["senior-cicd-github","senior-cicd-fastlane","senior-cicd-firebase","senior-cicd-play"],
    "senior.leadership": ["senior-arch-leadership"],
    "senior.product_evolution": ["senior-arch-product-evolution"],
    "senior.ai_product_engineering": ["senior-platform-ai","senior-platform-ai-product"],
}
for tid, t in TRACKS.items():
    for lvl in t["levels"]:
        th = lvl["themes"][0]
        M[th["id"]] = [f"special-{tid}-{lvl['grade']}"]

# deterministic theme order used for SKILL_TO_THEME_ID
theme_order = [th["id"] for g in data["grades"] for th in g["themes"]]
for t in data["specialization_tracks"]:
    for lvl in t["levels"]:
        theme_order.append(lvl["themes"][0]["id"])

skill_to_theme = {}
for tid in theme_order:
    for sid in M[tid]:
        skill_to_theme.setdefault(sid, tid)

def ts_string_array(items, indent=4):
    pad = " " * indent
    return "[\n" + "".join(f"{pad}{q(x)},\n" for x in items) + pad[:-2] + "]"

lines = []
lines.append('// Generated once from android_kotlin_interview_roadmap_v1.3.0_tagged.json.')
lines.append('// The map binds curriculum themes to the platform skills that cover them.')
lines.append('// Do not regenerate casually: skill ids and question ids depend on it.')
lines.append('')
lines.append('export const THEME_TO_SKILL_IDS: Record<string, string[]> = {')
for tid in theme_order:
    lines.append(f'  {q(tid)}: [{", ".join(q(x) for x in M[tid])}],')
lines.append('};')
lines.append('')
lines.append('export const SKILL_TO_THEME_ID: Record<string, string> = {')
for sid in sorted(skill_to_theme):
    lines.append(f'  {q(sid)}: {q(skill_to_theme[sid])},')
lines.append('};')
lines.append('')
lines.append('export function getSkillIdsForTheme(themeId: string): string[] {')
lines.append('  return THEME_TO_SKILL_IDS[themeId] ?? [];')
lines.append('}')
lines.append('')
lines.append('export function getThemeForSkill(skillId: string): string | undefined {')
lines.append('  return SKILL_TO_THEME_ID[skillId];')
lines.append('}')
lines.append('')
lines.append('/** Anchor skill of a theme: the first mapped skill. Roadmap edges use it. */')
lines.append('export function getAnchorSkillForTheme(themeId: string): string | undefined {')
lines.append('  return THEME_TO_SKILL_IDS[themeId]?.[0];')
lines.append('}')
write("src/data/curriculum-map.ts", "\n".join(lines) + "\n")

# ---------------------------------------------------------------- themes catalog
theme_lines = [
    'export interface CurriculumTheme {',
    '  id: string;',
    '  name: string;',
    '  grade: "junior" | "middle" | "senior";',
    '  directionId: string;',
    '  requiredForGradeProgression: boolean;',
    '  depthMax: number;',
    '  skillIds: string[];',
    '}',
    '',
    'export const curriculumThemes: CurriculumTheme[] = [',
]
for tid in theme_order:
    th = THEMES[tid]
    theme_lines += [
        '  {',
        f'    id: {q(tid)},',
        f'    name: {q(th["name"])},',
        f'    grade: {q(th["grade"])},',
        f'    directionId: {q(th["track"] if th["track"] != "core" else "android")},',
        f'    requiredForGradeProgression: {str(th["required_for_grade_progression"]).lower()},',
        f'    depthMax: {th["depth_range"]["max"]},',
        '    skillIds: [',
        *[f'      {q(sid)},' for sid in M[tid]],
        '    ],',
        '  },',
    ]
theme_lines += [
    '];',
    '',
    'export function getThemesByDirection(directionId: string): CurriculumTheme[] {',
    '  return curriculumThemes.filter((theme) => theme.directionId === directionId);',
    '}',
    '',
    'export function getThemeById(id: string): CurriculumTheme | undefined {',
    '  return curriculumThemes.find((theme) => theme.id === id);',
    '}',
    '',
]
write("src/data/themes.ts", "\n".join(theme_lines))

# ---------------------------------------------------------------- levels
DIRECTIONS = [
    ("android", "Android", "Основной Android/Kotlin-трек."),
    ("kmp", "Kotlin Multiplatform", "Kotlin Multiplatform и Compose Multiplatform."),
    ("form_factors", "Form factors", "Wear OS, TV и Android Auto."),
    ("graphics", "Graphics", "Graphics, rendering и мультимедиа."),
    ("hardware", "Hardware", "Hardware и platform APIs."),
    ("enterprise", "Enterprise", "Enterprise Android и managed devices."),
]
MIDDLE_DESCRIPTION = (
    "Разработчик самостоятельно решает большинство типовых задач Android-разработки и уверенно применяет продвинутые возможности Kotlin, Coroutines и Flow. Разрабатывает интерфейсы на Views и Jetpack Compose, проектирует слой данных с использованием Room, Paging, кэширования и Offline First, интегрируется с сетевыми API и фоновыми задачами. Применяет MVVM, MVI и принципы UDF, использует DI, умеет проектировать и тестировать отдельные архитектурные компоненты, диагностировать ошибки и проблемы производительности. Глубоко понимает механизмы Kotlin, Coroutines, Flow и Jetpack Compose, проектирует Clean Architecture и многомодульные приложения, решает задачи криптографической защиты и оптимизации. Способен самостоятельно разрабатывать, сопровождать и оптимизировать production-ready приложения и принимать архитектурные решения в рамках крупных функциональных областей."
)
CORE_LEVELS = [
    ("junior", "Junior", "junior", 1, 0, "Разработчик знает основы программирования и Kotlin, понимает базовые механизмы Android и умеет создавать простые приложения с XML-интерфейсом. Работает с навигацией, локальным хранением данных и REST API, использует корутины для базовых асинхронных операций. Понимает основы MVVM, ViewModel и Repository, умеет писать простые unit- и UI-тесты и пользоваться инструментами разработки и отладки."),
    ("middle", "Middle", "middle", 2, 3, MIDDLE_DESCRIPTION),
    ("senior", "Senior", "senior", 3, 5, "Разработчик обладает глубоким пониманием Kotlin, JVM, Coroutines и Android Platform Internals, способен анализировать работу компилятора, runtime, системных сервисов и инфраструктуры UI. Проектирует архитектуру крупных систем, определяет границы предметных областей и взаимодействие независимых компонентов, применяет DDD, Event-Driven Architecture и CQRS там, где это оправдано. Принимает решения по архитектуре слоя данных, синхронизации, сетевым протоколам, безопасности и производительности с учётом системных ограничений. Выстраивает стратегии тестирования, CI/CD и релизных процессов, обеспечивает качество и надёжность продукта в production. Способен определять техническое направление развития продукта, оценивать архитектурные риски и обосновывать решения, влияющие на масштабируемость, безопасность и долгосрочную сопровождаемость системы."),
]
level_lines = ['export interface Level {', '  id: string;', '  name: string;', '  slug: string;', '  description: string;', '  levelOrder: number;', '  requiredProjectCount: number;', '  /** Learning direction; core Android levels omit it and default to "android". */', '  directionId?: string;', '}', '', 'export const levels: Level[] = [']
for lid, name, slug, order, projects, desc in CORE_LEVELS:
    level_lines += ['  {', f'    id: {q(lid)},', f'    name: {q(name)},', f'    slug: {q(slug)},', f'    description: {q(desc)},', f'    levelOrder: {order},', f'    requiredProjectCount: {projects},', f'    directionId: "android",', '  },']
for t in data["specialization_tracks"]:
    for lvl in t["levels"]:
        th = lvl["themes"][0]
        lid = f"{t['id']}-{lvl['grade']}"
        name = lvl["grade"].capitalize()
        level_lines += ['  {', f'    id: {q(lid)},', f'    name: {q(name)},', f'    slug: {q(lvl["grade"])},', f'    description: {q(th["scope"])},', f'    levelOrder: {GRADE_ORDER[lvl["grade"]]},', '    requiredProjectCount: 0,', f'    directionId: {q(t["id"])},', '  },']
level_lines += ['];', '', 'export function getLevelsByDirection(directionId: string): Level[] {', '  return levels', '    .filter((level) => (level.directionId ?? "android") === directionId)', '    .sort((a, b) => a.levelOrder - b.levelOrder);', '}', '', 'export function getLevelById(id: string): Level | undefined {', '  return levels.find((level) => level.id === id);', '}', '', '/** Legacy lookup: resolves a grade slug inside Android. */', 'export function getLevelBySlug(slug: string): Level | undefined {', '  return levels.find((level) => (level.directionId ?? "android") === "android" && level.slug === slug);', '}', '', 'export function getLevelByDirectionAndSlug(', '  directionId: string,', '  slug: string,', '): Level | undefined {', '  return levels.find(', '    (level) =>', '      (level.directionId ?? "android") === directionId && level.slug === slug,', '  );', '}', '', 'export function levelDirectionId(level: Level): string {', '  return level.directionId ?? "android";', '}', '']
write("src/data/levels.ts", "\n".join(level_lines))

# ---------------------------------------------------------------- directions catalog
directions_lines = ['export interface Direction {', '  id: string;', '  name: string;', '  description: string;', '}', '', 'export const directions: Direction[] = [']
for did, name, desc in DIRECTIONS:
    directions_lines += ['  {', f'    id: {q(did)},', f'    name: {q(name)},', f'    description: {q(desc)},', '  },']
directions_lines += ['];', '', 'export const DEFAULT_DIRECTION_ID = "android";', '', 'export function getDirectionById(id: string): Direction | undefined {', '  return directions.find((direction) => direction.id === id);', '}', '']
write("src/data/directions.ts", "\n".join(directions_lines))

# ---------------------------------------------------------------- categories
CORE_CATEGORIES = [
    ("junior-osnovy","junior","Основы программирования",1),
    ("junior-kotlin","junior","Kotlin Basics",2),
    ("junior-android","junior","Android Basics",3),
    ("junior-ui","junior","UI Basics (XML)",4),
    ("junior-data","junior","Data & Storage Basics",5),
    ("junior-async","junior","Асинхронность",6),
    ("junior-arch","junior","Архитектура",7),
    ("junior-nav","junior","Навигация и компоненты",8),
    ("junior-test","junior","Тестирование",9),
    ("junior-tools","junior","Инструменты",10),
    ("middle-kotlin","middle","Kotlin",1),
    ("middle-coroutines","middle","Coroutines & Flow",2),
    ("middle-components","middle","Android Components",3),
    ("middle-ui","middle","UI (Views + Compose)",4),
    ("middle-arch","middle","Architecture",5),
    ("middle-data","middle","Data Layer",6),
    ("middle-networking","middle","Networking",7),
    ("middle-di","middle","Dependency Injection",8),
    ("middle-test","middle","Testing",9),
    ("middle-tools","middle","Tools",10),
    ("strong-kotlin","middle","Kotlin Advanced",11),
    ("strong-flow","middle","Flow Deep Dive",12),
    ("strong-compose","middle","Compose Advanced",13),
    ("strong-arch","middle","Architecture",14),
    ("strong-data","middle","Data",15),
    ("strong-security","middle","Security",16),
    ("strong-perf","middle","Performance",17),
    ("senior-kotlin","senior","Kotlin Expert",1),
    ("senior-concurrency","senior","Concurrency Expert",2),
    ("senior-platform","senior","Android Platform Expert",3),
    ("senior-compose","senior","Compose Advanced",4),
    ("senior-arch","senior","Architecture & Design",5),
    ("senior-data","senior","Data Layer",6),
    ("senior-networking","senior","Networking",7),
    ("senior-di","senior","Dependency Injection",8),
    ("senior-perf","senior","Performance",9),
    ("senior-test","senior","Testing",10),
    ("senior-cicd","senior","CI/CD",11),
    ("senior-security","senior","Security",12),
]
cat_lines = ['export interface Category {', '  id: string;', '  levelId: string;', '  name: string;', '  sortOrder: number;', '}', '', 'export const categories: Category[] = [']
for cid, lid, name, order in CORE_CATEGORIES:
    cat_lines.append('  {' + f' id: {q(cid)}, levelId: {q(lid)}, name: {q(name)}, sortOrder: {order} ' + '},')
for t in data["specialization_tracks"]:
    for lvl in t["levels"]:
        th = lvl["themes"][0]
        cid = f"{t['id']}-{lvl['grade']}-core"
        cat_lines.append('  {' + f' id: {q(cid)}, levelId: {q(t["id"] + "-" + lvl["grade"])}, name: {q(th["name"])}, sortOrder: 1 ' + '},')
cat_lines += ['];', '', 'export function getCategoriesByLevelId(levelId: string): Category[] {', '  return categories', '    .filter((category) => category.levelId === levelId)', '    .sort((a, b) => a.sortOrder - b.sortOrder);', '}', '', 'export function getCategoryById(id: string): Category | undefined {', '  return categories.find((category) => category.id === id);', '}', '']
write("src/data/categories.ts", "\n".join(cat_lines))

# ---------------------------------------------------------------- skills: merge middle + strong
def render_skill_block(block, force_required=None):
    b = block
    if force_required is not None:
        b = re.sub(r'requiredForLevelUp: (true|false)', f'requiredForLevelUp: {str(force_required).lower()}', b)
    return "  {\n" + b + "\n  },"
middle_blocks = BLOCKS["middle"] + BLOCKS["strong-middle"]
merged = ['import type { Skill } from "./types";', '', 'export const middleSkills: Skill[] = [']
merged += [render_skill_block(b) for b in middle_blocks]
merged += ['];', '']
write("src/data/skills/middle.ts", "\n".join(merged))

senior_blocks = [render_skill_block(b, True) for b in BLOCKS["senior"]]
write("src/data/skills/senior.ts", "\n".join(['import type { Skill } from "./types";', '', 'export const seniorSkills: Skill[] = ['] + senior_blocks + ['];', '']))

junior_blocks = [render_skill_block(b) for b in BLOCKS["junior"]]
write("src/data/skills/junior.ts", "\n".join(['import type { Skill } from "./types";', '', 'export const juniorSkills: Skill[] = ['] + junior_blocks + ['];', '']))

# ---------------------------------------------------------------- skills: gaps
def new_skill_block(sid, s, required):
    return "\n".join([
        "  {",
        f'    id: {q(sid)},',
        f'    categoryId: {q(s["categoryId"])},',
        f'    name: {q(s["name"])},',
        f'    description: {q(s["description"])},',
        '    subtopics: [',
        *[f'      {q(x)},' for x in s["subtopics"]],
        '    ],',
        f'    difficulty: {q(s["difficulty"])},',
        f'    sortOrder: {s["sortOrder"]},',
        f'    requiredForLevelUp: {str(required).lower()},',
        "  },",
    ])
gap_lines = ['import type { Skill } from "./types";', '', 'export const curriculumGapSkills: Skill[] = [']
for sid, s in NEW_SKILLS.items():
    gap_lines.append(new_skill_block(sid, s, sid.startswith("senior-")))
gap_lines += ['];', '']
write("src/data/skills/curriculum-gaps.ts", "\n".join(gap_lines))

# ---------------------------------------------------------------- skills: directions
def tidy_subtopic(text):
    text = text.strip().rstrip("?.")
    if len(text) > 78:
        text = text[:77].rstrip() + "…"
    return text

for t in data["specialization_tracks"]:
    did = t["id"]
    lines = ['import type { Skill } from "./types";', '', f'export const {did}Skills: Skill[] = [']
    for lvl in t["levels"]:
        th = lvl["themes"][0]
        sid = f"special-{did}-{lvl['grade']}"
        subs = []
        for item in th["questions"]:
            s = tidy_subtopic(item["text"])
            if s not in subs:
                subs.append(s)
        subs = subs[:8]
        lines += [
            "  {",
            f'    id: {q(sid)},',
            f'    categoryId: {q(did + "-" + lvl["grade"] + "-core")},',
            f'    name: {q(th["name"])},',
            f'    description: {q(th["scope"])},',
            '    subtopics: [',
            *[f'      {q(x)},' for x in subs],
            '    ],',
            f'    difficulty: {q("easy" if lvl["grade"] == "junior" else "medium" if lvl["grade"] == "middle" else "hard")},',
            '    sortOrder: 1,',
            '    requiredForLevelUp: true,',
            "  },",
        ]
    lines += ['];', '']
    write(f"src/data/skills/{did}.ts", "\n".join(lines))

# index
index_lines = ['import { categories } from "../categories";', '', 'import { juniorSkills } from "./junior";', 'import { middleSkills } from "./middle";', 'import { seniorSkills } from "./senior";', 'import { curriculumGapSkills } from "./curriculum-gaps";']
for t in data["specialization_tracks"]:
    index_lines.append(f'import {{ {t["id"]}Skills }} from "./{t["id"]}";')
index_lines += ['', 'import type { Skill } from "./types";', '', 'export type { Skill, Difficulty } from "./types";', '', 'export const skills: Skill[] = [', '  ...juniorSkills,', '  ...middleSkills,', '  ...seniorSkills,', '  ...curriculumGapSkills,']
for t in data["specialization_tracks"]:
    index_lines.append(f'  ...{t["id"]}Skills,')
index_lines += ['];', '', 'export function getSkillsByCategoryId(categoryId: string): Skill[] {', '  return skills', '    .filter((skill) => skill.categoryId === categoryId)', '    .sort((a, b) => a.sortOrder - b.sortOrder);', '}', '', 'export function getSkillById(id: string): Skill | undefined {', '  return skills.find((skill) => skill.id === id);', '}', '', 'export function getSkillsByLevelId(levelId: string): Skill[] {', '  const levelCategoryIds = categories', '    .filter((category) => category.levelId === levelId)', '    .map((category) => category.id);', '  return skills.filter((skill) => levelCategoryIds.includes(skill.categoryId));', '}', '', 'export function getSkillsByDirectionId(directionId: string): Skill[] {', '  const levelIds = categories', '    .map((category) => category.levelId)', '    .filter((levelId) => levelId === directionId || levelId.startsWith(`${directionId}-`));', '  return skills.filter((skill) =>', '    categories.some(', '      (category) =>', '        category.id === skill.categoryId && levelIds.includes(category.levelId),', '    ),', '  );', '}', '']
write("src/data/skills/index.ts", "\n".join(index_lines))

# ---------------------------------------------------------------- quiz questions
TYPE_LABEL = {"concept":"определение и понимание","comparison":"сравнение и trade-offs","code_analysis":"анализ кода","implementation":"реализация","debugging":"диагностика ошибок","design":"проектирование","tradeoff":"обоснование компромиссов","scenario":"рабочий сценарий","system_design":"системное проектирование","practical":"практическая задача","experience":"опыт"}
def rubric_for(th, item):
    depth = th["depth_range"]["max"]
    scale = data["depth_scale"][str(depth)]
    return f"{scale} Формат ответа: {TYPE_LABEL.get(item['type'], item['type'])}."

def questions_by_skill():
    result = {}  # (grade, skillId) -> list
    for tid in theme_order:
        th = THEMES[tid]
        ids = M[tid]
        for idx, item in enumerate(th["questions"]):
            sid = ids[idx % len(ids)]
            result.setdefault((th["grade"], sid), []).append((tid, item))
    return result

by_skill = questions_by_skill()
for grade in ["junior", "middle", "senior"]:
    lines = ['import type { QuizQuestion } from "./types";', '', f'export const {grade}QuizQuestions: QuizQuestion[] = [']
    for (g, sid), items in by_skill.items():
        if g != grade:
            continue
        for tid, item in items:
            th = THEMES[tid]
            lines += [
                "  {",
                f'    id: {q(item["id"])},',
                f'    skillId: {q(sid)},',
                f'    grade: {q(grade)},',
                f'    topic: {q(th["name"])},',
                f'    question: {q(item["text"])},',
                f'    rubric: {q(rubric_for(th, item))},',
                f'    priority: {th["depth_range"]["max"]},',
                '    source: "curriculum",',
                "  },",
            ]
    lines += ['];', '']
    write(f"src/data/quiz-questions/{grade}.ts", "\n".join(lines))

write("src/data/quiz-questions/types.ts", "\n".join([
    'export type QuizGrade = "junior" | "middle" | "senior";',
    '',
    'export interface QuizQuestion {',
    '  id: string;',
    '  skillId: string;',
    '  grade: QuizGrade;',
    '  topic: string;',
    '  question: string;',
    '  rubric: string;',
    '  priority?: number;',
    '  source?: "manual" | "study" | "curriculum";',
    '}',
    '',
]))

write("src/data/quiz-questions/index.ts", "\n".join([
    'import { juniorQuizQuestions } from "./junior";',
    'import { middleQuizQuestions } from "./middle";',
    'import { seniorQuizQuestions } from "./senior";',
    '',
    'import type { QuizQuestion, QuizGrade } from "./types";',
    '',
    'export type { QuizQuestion, QuizGrade } from "./types";',
    '',
    'export const allQuizQuestions: QuizQuestion[] = [',
    '  ...juniorQuizQuestions,',
    '  ...middleQuizQuestions,',
    '  ...seniorQuizQuestions,',
    '];',
    '',
    'export const quizQuestionsBySkill: Record<string, QuizQuestion[]> = allQuizQuestions.reduce(',
    '  (acc, question) => {',
    '    (acc[question.skillId] ??= []).push(question);',
    '    return acc;',
    '  },',
    '  {} as Record<string, QuizQuestion[]>,',
    ');',
    '',
    'export function getQuizQuestionsBySkill(skillId: string): QuizQuestion[] {',
    '  return quizQuestionsBySkill[skillId] ?? [];',
    '}',
    '',
    'export const QUIZ_GRADES: QuizGrade[] = ["junior", "middle", "senior"];',
    '',
    'export function getGradeLevelOrder(grade: QuizGrade): number {',
    '  switch (grade) {',
    '    case "junior":',
    '      return 1;',
    '    case "middle":',
    '      return 2;',
    '    case "senior":',
    '      return 3;',
    '  }',
    '}',
    '',
    'export function getQuizGradeCounts(skillId: string): Record<QuizGrade, number> {',
    '  const counts = QUIZ_GRADES.reduce((acc, grade) => {',
    '    acc[grade] = 0;',
    '    return acc;',
    '  }, {} as Record<QuizGrade, number>);',
    '  for (const q of getQuizQuestionsBySkill(skillId)) counts[q.grade] += 1;',
    '  return counts;',
    '}',
    '',
    'export function getTotalQuizQuestions(skillId: string): number {',
    '  return getQuizQuestionsBySkill(skillId).length;',
    '}',
    '',
]))

# ---------------------------------------------------------------- interview questions
def group_interview():
    topics = []
    for tid in theme_order:
        th = THEMES[tid]
        ids = M[tid]
        buckets = {}
        for idx, item in enumerate(th["questions"]):
            sid = ids[idx % len(ids)]
            buckets.setdefault(sid, []).append(item)
        for sid, items in buckets.items():
            topics.append((th["grade"], sid, th["name"], items, th))
    return topics

topics = group_interview()
for grade in ["junior", "middle", "senior"]:
    lines = ['import type { StudyInterviewTopic } from "./types";', '', f'export const {grade}StudyInterviewQuestions: StudyInterviewTopic[] = [']
    for g, sid, topic, items, th in topics:
        if g != grade:
            continue
        lines += [
            "  {",
            f'    grade: {q(grade)},',
            f'    skillId: {q(sid)},',
            f'    topic: {q(topic)},',
            '    questions: [',
        ]
        for item in items:
            lines += [
                "      {",
                f'        question: {q(item["text"])},',
                '        answer: "",',
                f'        rubric: {q(rubric_for(th, item))},',
                f'        priority: {th["depth_range"]["max"]},',
                "      },",
            ]
        lines += ['    ],', "  },"]
    lines += ['];', '']
    write(f"src/data/study-interview-questions/{grade}.ts", "\n".join(lines))

write("src/data/study-interview-questions/types.ts", "\n".join([
    'export type StudyInterviewGrade = "junior" | "middle" | "senior";',
    '',
    'export interface StudyInterviewQuestion {',
    '  question: string;',
    '  /** Empty until authored: the v1.3.0 curriculum ships questions only. */',
    '  answer: string;',
    '  rubric?: string;',
    '  priority?: number;',
    '}',
    '',
    'export interface StudyInterviewTopic {',
    '  grade: StudyInterviewGrade;',
    '  skillId: string;',
    '  topic: string;',
    '  questions: StudyInterviewQuestion[];',
    '}',
    '',
]))

write("src/data/study-interview-questions/index.ts", "\n".join([
    'import type { StudyInterviewTopic } from "./types";',
    'import { juniorStudyInterviewQuestions } from "./junior";',
    'import { middleStudyInterviewQuestions } from "./middle";',
    'import { seniorStudyInterviewQuestions } from "./senior";',
    '',
    'export type { StudyInterviewTopic, StudyInterviewQuestion } from "./types";',
    '',
    'export const allStudyInterviewTopics: StudyInterviewTopic[] = [',
    '  ...juniorStudyInterviewQuestions,',
    '  ...middleStudyInterviewQuestions,',
    '  ...seniorStudyInterviewQuestions,',
    '];',
    '',
    'export function getStudyInterviewTopicsBySkill(skillId: string): StudyInterviewTopic[] {',
    '  return allStudyInterviewTopics.filter((topic) => topic.skillId === skillId);',
    '}',
    '',
    'export function getInterviewQuestionsForSkill(skillId: string) {',
    '  return getStudyInterviewTopicsBySkill(skillId).flatMap((topic) => topic.questions);',
    '}',
    '',
]))

# ---------------------------------------------------------------- roadmap links
KIND = {"prerequisite": "prerequisite", "progression": "progression", "recommended_before": "recommended_before", "related_to": "related_to"}
edges = []
seen = set()
for e in data["learning_graph"]["edges"]:
    a = M[e["from"]][0]
    b = M[e["to"]][0]
    key = (a, b)
    if a == b or key in seen:
        continue
    seen.add(key)
    edges.append((a, b, KIND[e["type"]], e["from"], e["to"]))
lines = ['export type RoadmapLinkKind =', '  | "prerequisite"', '  | "progression"', '  | "recommended_before"', '  | "related_to";', '', 'export interface RoadmapLink {', '  from: string;', '  to: string;', '  kind: RoadmapLinkKind;', '}', '', '/** Curated from learning_graph.edges of the v1.3.0 curriculum. */', 'export const ROADMAP_LINKS: RoadmapLink[] = [']
for a, b, kind, ta, tb in edges:
    lines.append(f'  {{ from: {q(a)}, to: {q(b)}, kind: {q(kind)} }}, // {ta} -> {tb}')
lines += ['];', '']
write("src/data/roadmap-links.ts", "\n".join(lines))

print("edges", len(edges))
print("total quiz questions", sum(len(x[3]) for x in topics))
