import type { StudyInterviewTopic } from "./types";

export const seniorStudyInterviewQuestions: StudyInterviewTopic[] = [
  {
    grade: "senior",
    skillId: "senior-kotlin-compiler",
    topic: "Kotlin: библиотечный API, ABI и эволюция языка",
    questions: [
      {
        question: "Как изменение default parameter, overload или constructor у публичного Kotlin API влияет на Java consumers и binary compatibility?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие ABI-breaking изменения может внести изменение sealed hierarchy, value class или public data class?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбрать между extension functions, member functions и wrapper abstractions в публичном API?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-kotlin-reflection",
    topic: "Kotlin: библиотечный API, ABI и эволюция языка",
    questions: [
      {
        question: "Какие проблемы возникают при изменении публичной inline function после публикации библиотеки?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять deprecation, migration path и semantic versioning публичной библиотеки?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить долгосрочную цену DSL и чрезмерно generic API?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: обоснование компромиссов.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-kotlin-annotations",
    topic: "Kotlin: библиотечный API, ABI и эволюция языка",
    questions: [
      {
        question: "Как @PublishedApi, @JvmName, @JvmOverloads, @JvmStatic и @JvmField влияют на генерируемый API?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить совместимость Kotlin API с Java consumers?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-kotlin-multiplatform",
    topic: "Kotlin: библиотечный API, ABI и эволюция языка",
    questions: [
      {
        question: "Как проектировать API с учётом type erasure и ограничений generics?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие подходы помогают проверять binary compatibility в CI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-kotlin-memory",
    topic: "JVM/ART performance и низкоуровневая диагностика",
    questions: [
      {
        question: "Как расследовать рост allocation rate, GC frequency и pause time в Android-приложении?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как ART compilation modes и Baseline Profiles влияют на startup и hot code?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие ограничения имеют heap dumps при поиске краткоживущих allocation bottlenecks?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как доказать, что оптимизация улучшила пользовательский опыт, а не только microbenchmark?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-kotlin-perf",
    topic: "JVM/ART performance и низкоуровневая диагностика",
    questions: [
      {
        question: "Как различить утечку в managed heap, native heap, graphics memory и resource leak?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить влияние Kotlin compiler-generated code и inlining на startup, code size и runtime?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выстроить воспроизводимый benchmark для проверки runtime гипотезы?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-perf-memory",
    topic: "JVM/ART performance и низкоуровневая диагностика",
    questions: [
      {
        question: "Какие runtime последствия могут иметь reflection, dynamic proxies и excessive class loading?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как исследовать class loading и initialization bottleneck при холодном старте?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать оптимизацию, если уменьшение CPU time увеличивает memory pressure?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: обоснование компромиссов.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-concurrency-internals",
    topic: "CS, concurrency и trade-offs на системном уровне",
    questions: [
      {
        question: "Как формально описать race condition, atomicity и happens-before?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как ограничить fan-out параллельных операций, не теряя cancellation и error propagation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-concurrency-dispatchers",
    topic: "CS, concurrency и trade-offs на системном уровне",
    questions: [
      {
        question: "Какие сценарии приводят к deadlock, livelock и starvation и как их различать?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить ordering событий между несколькими producer и consumer?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-concurrency-statemachine",
    topic: "CS, concurrency и trade-offs на системном уровне",
    questions: [
      {
        question: "Как выбрать между lock-based, lock-free и actor/message-passing подходами?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Когда достаточно at-least-once delivery с idempotency вместо exactly-once?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-concurrency-atomic",
    topic: "CS, concurrency и trade-offs на системном уровне",
    questions: [
      {
        question: "Какие trade-offs возникают между throughput, latency, fairness и memory overhead?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как тестировать конкурентную систему на interleavings и недетерминированные ошибки?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-concurrency-sharedflow",
    topic: "CS, concurrency и trade-offs на системном уровне",
    questions: [
      {
        question: "Как спроектировать bounded queue и определить поведение при переполнении?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать структуры данных для конкурентной нагрузки с ограничением памяти?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-art",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Какие системные компоненты участвуют в запуске Activity от launcher до выполнения app code?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как поведение приложения зависит от API level, targetSdk и vendor-specific implementation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-binder",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Как взаимодействуют ActivityTaskManager, Zygote, ActivityThread и Application при cold start?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие compatibility изменения учитывать при поддержке нескольких поколений Android?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-zygote",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Какие гарантии и ограничения Binder IPC создают transaction buffer и process boundary?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как отделить публичный SDK contract от детали реализации AOSP?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-ams",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Когда использовать AIDL, ContentProvider, Messenger или broadcast и каковы trade-offs?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как расследовать native crash/tombstone, если stack trace указывает на системную библиотеку?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-wms",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Как Android управляет приоритетами процессов и почему process importance отличается от process lifecycle callback?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать приложение для process recreation без постоянного фонового процесса?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-package",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Как low-memory handling взаимодействует с app process, LMK и memory pressure?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-looper",
    topic: "Android platform internals и системные границы",
    questions: [
      {
        question: "Как диагностировать системно обусловленный ANR или binder thread pool starvation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-background",
    topic: "Background execution, scheduling и ресурсные ограничения ОС",
    questions: [
      {
        question: "Как выбрать между WorkManager, JobScheduler, AlarmManager и Foreground Service для разных классов задач?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать durable work queue, переживающую reboot, process death и retry?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как учитывать Doze, App Standby, battery restrictions и restricted app state?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как реализовать cancellation, unique work и deduplication конкурирующих задач?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как объяснить продукту невозможность гарантированного запуска arbitrary background task в конкретный момент?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-perf-battery",
    topic: "Background execution, scheduling и ресурсные ограничения ОС",
    questions: [
      {
        question: "Каковы ограничения запуска Foreground Service, service types и user-visible work в актуальных Android версиях?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие гарантии выполнения реально может обещать приложение при ограничениях ОС?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить влияние background polling на battery, network и backend load?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как мигрировать фоновую архитектуру при изменении требований платформы?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-compose-compiler",
    topic: "Compose runtime, rendering и сложные UI performance вопросы",
    questions: [
      {
        question: "Как Composer и slot-based composition model сохраняют структуру и состояние между recomposition?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать, где читать быстро меняющийся state: composition, layout или draw phase?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Когда Compose Multiplatform или UI interop меняют допущения о rendering/threading?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-compose-slot",
    topic: "Compose runtime, rendering и сложные UI performance вопросы",
    questions: [
      {
        question: "Как изменения snapshot state распространяются к наблюдающим scopes и какие границы invalidation возникают?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как nested scroll, SubcomposeLayout и Lazy layouts влияют на измерение и scheduling?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как построить performance budget и regression suite для критичного UI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: проектирование.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-compose-recomposer",
    topic: "Compose runtime, rendering и сложные UI performance вопросы",
    questions: [
      {
        question: "Как compiler-generated restart groups, changed flags и skipping влияют на выполнение composable?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать custom Layout/Modifier, чтобы избежать лишних измерений, allocations и invalidations?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-compose-snapshot",
    topic: "Compose runtime, rendering и сложные UI performance вопросы",
    questions: [
      {
        question: "Какие последствия имеет unstable model data и когда immutability wrapper оправдан?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как анализировать frame timeline и связать Compose trace с system rendering pipeline?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-ddd",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Спроектируй архитектуру крупного Android-приложения с десятками feature teams и независимыми релизными потоками.",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: системное проектирование.",
        priority: 5,
      },
      {
        question: "Как определить non-functional requirements: startup, frame time, crash-free sessions, data freshness и battery?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-event",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как определить границы модулей и ownership, чтобы уменьшить coupling между командами?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать graceful degradation при недоступности backend или отдельного сервиса?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-cqrs",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как эволюционировать монолит без остановки разработки и big-bang rewrite?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать observability клиента без утечки пользовательских данных?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-scalability",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Какие части должны быть shared libraries, а какие — feature implementation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить operational complexity выбранной архитектуры, а не только чистоту кода?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-bounded",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как спроектировать offline-first client с conflict resolution, eventual consistency и retry-safe operations?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: системное проектирование.",
        priority: 5,
      },
      {
        question: "Как обеспечить эволюцию архитектуры при изменении продуктовых требований и технологий?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-di-dagger",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как обеспечить backward/forward compatibility клиента и backend при независимых релизах?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как объяснить trade-offs и получить согласие нескольких команд на решение?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-di-graph",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как спроектировать navigation, state restoration и deep-link routing для большой feature-модульной системы?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-di-scopes",
    topic: "Архитектура и system design мобильной системы",
    questions: [
      {
        question: "Как выбрать и задокументировать architectural decision с альтернативами и последствиями?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-data-room",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как выбрать canonical source of truth при наличии локальной БД, memory cache и remote API?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить consistency requirements отдельно для разных доменных сущностей?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-data-query",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как обеспечить идемпотентность при повторной доставке команды после timeout?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить стоимость хранения истории изменений, tombstones и soft deletes?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-data-multi",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как спроектировать conflict resolution для offline edits с разных устройств?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как не создавать ложное ощущение гарантированной синхронизации в offline-first UI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-data-sync",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Какие trade-offs у last-write-wins, version vectors, server-authoritative merge и manual resolution?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-networking-http2",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как обеспечить schema migration при нескольких версиях приложения в production?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-networking-http3",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как менять API contract и локальную схему без одновременного обновления всех клиентов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-networking-grpc",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как построить sync engine с durable queue, retry policy, deduplication и cancellation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-networking-tls",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как обнаружить и восстановить состояние, когда клиент и сервер расходятся длительное время?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-networking-cert",
    topic: "Data architecture, distributed consistency и синхронизация",
    questions: [
      {
        question: "Как обрабатывать частичный успех batch operation и безопасный повтор отдельных элементов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-data-pagination",
    topic: "Пагинация: согласованность, конкурентность и масштабирование",
    questions: [
      {
        question: "Как спроектировать cursor pagination, чтобы вставки и удаления между запросами не приводили к пропускам или дубликатам?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить согласованность между серверным cursor, локальным snapshot и отображаемым списком?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как разрешать гонки между refresh, append, локальными изменениями и синхронизацией?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать идемпотентность и дедупликацию повторных запросов страниц?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обрабатывать истечение cursor или изменение версии серверного контракта посреди сессии?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать стратегию кеширования и invalidation для больших offline-first списков?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как измерять и оптимизировать память, latency и количество сетевых запросов в paginated UI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать observability для ошибок загрузки отдельных страниц и деградации источников?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как тестировать детерминированность пагинации при конкурентных событиях и частичных отказах?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-perf-anr",
    topic: "Performance engineering и пользовательские SLO",
    questions: [
      {
        question: "Как определить performance SLO для cold startup, TTFD, frame jank, ANR и memory footprint?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как отличить корреляцию telemetry от причинного эффекта оптимизации?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как использовать Perfetto, Macrobenchmark, Baseline Profiles и Android Vitals в одном workflow?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как найти GPU-bound UI bottleneck, overdraw или texture upload проблему?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить trade-off между memory cache size, startup latency и network usage?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как приоритизировать performance work по пользовательскому impact и стоимости?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-perf-framemetrics",
    topic: "Performance engineering и пользовательские SLO",
    questions: [
      {
        question: "Как сегментировать telemetry по устройствам, API level, версии приложения и условиям сети?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать benchmark matrix по low-end/high-end устройствам и compilation states?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как установить startup budgets и предотвратить uncontrolled SDK initialization?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как распределить performance budgets между feature modules и third-party SDK?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как построить automated performance regression gate с учетом нестабильности измерений?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как доказать, что оптимизация не ухудшает maintainability и другие сценарии?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-test-contract",
    topic: "Quality engineering и тестовая инфраструктура",
    questions: [
      {
        question: "Как построить test strategy для приложения с сотнями feature modules и несколькими targets?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как создавать test seams для системных API, времени, сети и платформенных зависимостей?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить воспроизводимость тестов между локальными машинами и CI agents?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-test-integration",
    topic: "Quality engineering и тестовая инфраструктура",
    questions: [
      {
        question: "Как выбрать набор unit, contract, integration, UI, screenshot, E2E и performance tests?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить минимальный набор release-blocking checks?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как тестировать миграции данных, upgrade paths и backward compatibility?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-test-mutation",
    topic: "Quality engineering и тестовая инфраструктура",
    questions: [
      {
        question: "Как разделять tests по стоимости, стабильности и риску регрессии в CI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Когда оправданы mutation testing, property-based testing и fuzzing?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-test-snapshot",
    topic: "Quality engineering и тестовая инфраструктура",
    questions: [
      {
        question: "Как обнаруживать и устранять flaky tests без маскировки реальных проблем?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценивать качество по дефектам, escaped defects и confidence, а не только coverage?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-security-owasp",
    topic: "Security architecture, threat modeling и privacy",
    questions: [
      {
        question: "Как провести threat modeling и определить assets, actors, trust boundaries и attack surfaces?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как построить secure update/signing pipeline и защитить supply chain dependencies?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать security review для feature с hardware, external intents и пользовательскими файлами?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-security-encryption",
    topic: "Security architecture, threat modeling и privacy",
    questions: [
      {
        question: "Какие угрозы существуют для deep links, exported components, IPC и WebView?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать telemetry, crash reports и logs с учетом PII minimization?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-security-root",
    topic: "Security architecture, threat modeling и privacy",
    questions: [
      {
        question: "Как оценить модель угроз для refresh tokens, device-bound keys и encrypted storage?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как учитывать compromised devices и почему client-side integrity checks не заменяют серверную авторизацию?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-security-tamper",
    topic: "Security architecture, threat modeling и privacy",
    questions: [
      {
        question: "Что обеспечивает Android Keystore и какие угрозы остаются вне его защиты?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить security controls, необходимые по риску, а не по моде?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-security-leak",
    topic: "Security architecture, threat modeling и privacy",
    questions: [
      {
        question: "Когда certificate pinning оправдан и как избежать отказа клиентов при ротации сертификатов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как реагировать на раскрытие секрета или уязвимость в опубликованной версии?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-cicd-github",
    topic: "Build/release engineering и developer productivity",
    questions: [
      {
        question: "Как организовать convention plugins и included builds для крупного multi-module проекта?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать remote build cache для команды/CI и защищать целостность артефактов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как измерять developer productivity и build health без vanity metrics?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-cicd-fastlane",
    topic: "Build/release engineering и developer productivity",
    questions: [
      {
        question: "Как проектировать build logic с учетом configuration cache и project isolation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять Gradle/AGP/Kotlin/compiler plugin upgrades без блокировки разработки?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить ownership build infrastructure и SLA для команды?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-cicd-firebase",
    topic: "Build/release engineering и developer productivity",
    questions: [
      {
        question: "Как различить configuration cache miss и task/build cache miss при расследовании build bottleneck?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать dependency verification, locking и контроль транзитивных зависимостей?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выпускать multiplatform artifacts с разными target binaries и metadata?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-cicd-play",
    topic: "Build/release engineering и developer productivity",
    questions: [
      {
        question: "Как обеспечить reproducible builds и контролировать toolchain/SDK/dependency versions?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать release pipeline с approvals, signing, staged rollout и rollback?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-leadership",
    topic: "Technical leadership, mentoring и engineering ownership",
    questions: [
      {
        question: "Как сформировать техническую стратегию для приложения на горизонте 1–2 лет при меняющихся требованиях?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как приоритизировать технический долг относительно продуктовых задач?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как организовать RFC/ADR процесс так, чтобы он ускорял, а не блокировал решения?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как разрешать архитектурные разногласия между senior engineers?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как менторить разработчика, который знает API, но не умеет анализировать причины и trade-offs?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как выстроить review standards без микроменеджмента?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как планировать миграцию с учетом риска, feature delivery и rollback?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как делегировать техническое направление и не создавать single point of failure?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как сообщать бизнесу о техническом риске и объяснять последствия понятным языком?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Расскажи о техническом решении, которое оказалось ошибочным: как ты это обнаружил и что изменил?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Когда проблему нужно решать платформенной инициативой, а не локальным workaround?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
      {
        question: "Как оценить влияние архитектурного решения на скорость всей организации?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-arch-product-evolution",
    topic: "Product engineering, compatibility и эволюция платформы",
    questions: [
      {
        question: "Как превратить неоднозначные продуктовые требования в проверяемые functional и non-functional requirements?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить минимальную Android version и оценить стоимость поддержки старых API?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять API/feature compatibility между версиями приложения и backend?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как планировать staged rollout, feature flags и безопасную отмену изменения?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как учитывать adaptive form factors, large screens, foldables, desktop windows и accessibility?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить влияние third-party SDK на startup, privacy, security и build stability?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как решить, нужно ли заменять библиотеку/фреймворк, не делая rewrite ради моды?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить migration risk при обновлении Kotlin, AGP, Compose и AndroidX одновременно?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать между native Android, KMP и shared code по требованиям продукта?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: обоснование компромиссов.",
        priority: 5,
      },
      {
        question: "Как построить technical roadmap, который поддерживает продуктовые цели и снижает долгосрочные риски?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-ai",
    topic: "AI-архитектура на клиенте, эксперименты и продуктовая телеметрия",
    questions: [
      {
        question: "Как спроектировать гибридную архитектуру (on-device + cloud fallback) с динамической маршрутизацией запросов по возможностям устройства, сети и бюджету стоимости?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: системное проектирование.",
        priority: 5,
      },
      {
        question: "Как спроектировать клиентскую инфраструктуру feature flags, remote config и A/B-экспериментов с мгновенным kill-switch и без гонок при холодном старте?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: проектирование.",
        priority: 5,
      },
      {
        question: "Как защитить приложение от prompt injection, небезопасных deeplink/intent-вызовов и невалидных структурированных ответов модели?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценивать ROI и совокупную стоимость владения (размер бинарника, поддержка устройств, inference cost) перед запуском ML/AI-функциональности в продакшн?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: обоснование компромиссов.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "senior-platform-ai-product",
    topic: "AI-архитектура на клиенте, эксперименты и продуктовая телеметрия",
    questions: [
      {
        question: "Как определить SLO для AI-функций на мобильном клиенте (latency первого токена, потребление RAM/батареи, thermal impact) и контролировать деградацию?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать продуктовую и техническую телеметрию для оценки качества AI-функций и A/B-гипотез с соблюдением PII minimization?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Какие инженерные практики, статический анализ и правила code review нужно внедрить в команде при активном использовании AI-ассистентов для генерации кода и тестов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: опыт.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "special-kmp-senior",
    topic: "KMP platform strategy, library design и эксплуатация",
    questions: [
      {
        question: "Как определить оптимальную границу shared code между бизнес-логикой, persistence, networking и UI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить стоимость KMP с учетом команд, CI, debugging, test matrix и платформенных компетенций?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать публичный multiplatform library API для Kotlin/Native и Swift consumers?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять бинарной совместимостью и публикацией framework/artifacts для разных targets?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать concurrency model без assumptions о JVM threading в common code?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать crash reporting и observability в shared code с платформенными диагностическими деталями?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как строить CI matrix для targets и сокращать стоимость cross-platform validation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как мигрировать существующую Android/iOS codebase к KMP постепенно?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить части приложения, которые не следует переносить в shared code?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять version alignment Kotlin, Compose Multiplatform, Gradle plugins и native toolchains?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "special-graphics-senior",
    topic: "Realtime graphics и multimedia architecture",
    questions: [
      {
        question: "Как спроектировать rendering pipeline с минимизацией frame latency и копирования buffer data?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как диагностировать GPU stalls, texture upload bottlenecks и synchronization overhead?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять EGL/Vulkan resources при потере и восстановлении surface?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выбирать между Canvas, RenderEffect, OpenGL ES, Vulkan и Compose graphics APIs по workload?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать real-time video processing pipeline с backpressure и bounded memory?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять hardware codec capabilities, adaptive bitrate и device fragmentation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как построить observability rendering quality на разных GPU/vendor devices?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить battery/thermal impact непрерывного GPU/media workload?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить graceful fallback при различии codec и GPU capabilities?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "special-hardware-senior",
    topic: "Hardware platform architecture и reliability",
    questions: [
      {
        question: "Как спроектировать абстракцию устройства для разных моделей и версий firmware?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как определить retry/recovery policy при частичных BLE/GATT failures?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить корректность операций при reconnect и дублирующих hardware events?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять permissions, foreground service и пользовательской прозрачностью для длительной работы с hardware?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать device protocol/version negotiation и backward compatibility?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как диагностировать проблемы, зависящие от производителя, chipset или firmware?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как построить telemetry без сбора лишних персональных или device-identifying данных?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как оценить безопасность pairing, key storage и обмена данными с внешним устройством?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "special-enterprise-senior",
    topic: "Enterprise fleet architecture и compliance",
    questions: [
      {
        question: "Как спроектировать lifecycle приложения на fully managed и corporate-owned personally enabled устройствах?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как организовать staged rollout и rollback для парка устройств с ограниченной связью?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить удаленную диагностику и observability без чрезмерного сбора данных?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать secure update channel и проверку целостности корпоративного артефакта?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как минимизировать влияние vendor-specific Android Enterprise implementation?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как моделировать policy drift и восстанавливать устройство к требуемой конфигурации?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как согласовать device management, application security и privacy requirements?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
  {
    grade: "senior",
    skillId: "special-form_factors-senior",
    topic: "Архитектура продуктов для нескольких форм-факторов",
    questions: [
      {
        question: "Как определить границы общего кода и платформенных UI/interaction layers для phone, tablet, Wear OS, TV и automotive?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать единое domain/data ядро при принципиально разных input, session и lifecycle моделях устройств?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять capability detection и graceful degradation на устройствах с разными API и hardware features?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как проектировать синхронизацию между телефоном и часами с учётом периодической связи, задержек и конфликтов?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как обеспечить энергопотребление и latency в Wear OS при ограниченных ресурсах и фоновых ограничениях?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как спроектировать media architecture для Android TV с учётом DRM, playback lifecycle, remote input и accessibility?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как выстроить архитектуру автомобильного приложения, чтобы UX соответствовал категориям и ограничениям Android Auto/Automotive OS?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как включать driver-distraction, parked-only flows и OEM differences в requirements и acceptance criteria?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
      {
        question: "Как управлять release, compatibility и test matrix для нескольких форм-факторов без чрезмерного роста стоимости CI?",
        answer: "",
        rubric: "Design: спроектировать решение, сравнить альтернативы, обосновать trade-offs и учитывать системные последствия. Формат ответа: определение и понимание.",
        priority: 5,
      },
    ],
  },
];
