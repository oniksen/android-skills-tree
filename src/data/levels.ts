export interface Level {
  id: string;
  name: string;
  slug: string;
  description: string;
  levelOrder: number;
  requiredProjectCount: number;
  /** Learning direction; core Android levels omit it and default to "android". */
  directionId?: string;
}

export const levels: Level[] = [
  {
    id: "junior",
    name: "Junior",
    slug: "junior",
    description: "Разработчик знает основы программирования и Kotlin, понимает базовые механизмы Android и умеет создавать простые приложения с XML-интерфейсом. Работает с навигацией, локальным хранением данных и REST API, использует корутины для базовых асинхронных операций. Понимает основы MVVM, ViewModel и Repository, умеет писать простые unit- и UI-тесты и пользоваться инструментами разработки и отладки.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "android",
  },
  {
    id: "middle",
    name: "Middle",
    slug: "middle",
    description: "Разработчик самостоятельно решает большинство типовых задач Android-разработки и уверенно применяет продвинутые возможности Kotlin, Coroutines и Flow. Разрабатывает интерфейсы на Views и Jetpack Compose, проектирует слой данных с использованием Room, Paging, кэширования и Offline First, интегрируется с сетевыми API и фоновыми задачами. Применяет MVVM, MVI и принципы UDF, использует DI, умеет проектировать и тестировать отдельные архитектурные компоненты, диагностировать ошибки и проблемы производительности. Глубоко понимает механизмы Kotlin, Coroutines, Flow и Jetpack Compose, проектирует Clean Architecture и многомодульные приложения, решает задачи криптографической защиты и оптимизации. Способен самостоятельно разрабатывать, сопровождать и оптимизировать production-ready приложения и принимать архитектурные решения в рамках крупных функциональных областей.",
    levelOrder: 2,
    requiredProjectCount: 3,
    directionId: "android",
  },
  {
    id: "senior",
    name: "Senior",
    slug: "senior",
    description: "Разработчик обладает глубоким пониманием Kotlin, JVM, Coroutines и Android Platform Internals, способен анализировать работу компилятора, runtime, системных сервисов и инфраструктуры UI. Проектирует архитектуру крупных систем, определяет границы предметных областей и взаимодействие независимых компонентов, применяет DDD, Event-Driven Architecture и CQRS там, где это оправдано. Принимает решения по архитектуре слоя данных, синхронизации, сетевым протоколам, безопасности и производительности с учётом системных ограничений. Выстраивает стратегии тестирования, CI/CD и релизных процессов, обеспечивает качество и надёжность продукта в production. Способен определять техническое направление развития продукта, оценивать архитектурные риски и обосновывать решения, влияющие на масштабируемость, безопасность и долгосрочную сопровождаемость системы.",
    levelOrder: 3,
    requiredProjectCount: 5,
    directionId: "android",
  },
  {
    id: "kmp-junior",
    name: "Junior",
    slug: "junior",
    description: "Назначение KMP, targets, source sets и простейшее разделение общего и платформенного кода.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "kmp",
  },
  {
    id: "kmp-middle",
    name: "Middle",
    slug: "middle",
    description: "Настройка multi-target проекта, boundaries, tests и платформенных реализаций.",
    levelOrder: 2,
    requiredProjectCount: 0,
    directionId: "kmp",
  },
  {
    id: "kmp-senior",
    name: "Senior",
    slug: "senior",
    description: "Архитектурные решения для shared code, public APIs, платформенных ограничений, релизов и поддержки targets.",
    levelOrder: 3,
    requiredProjectCount: 0,
    directionId: "kmp",
  },
  {
    id: "graphics-junior",
    name: "Junior",
    slug: "junior",
    description: "Базовые понятия изображения, координат, кадров и media pipeline.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "graphics",
  },
  {
    id: "graphics-middle",
    name: "Middle",
    slug: "middle",
    description: "Buffers, surfaces, frame timing, hardware acceleration, codec pipeline и диагностика.",
    levelOrder: 2,
    requiredProjectCount: 0,
    directionId: "graphics",
  },
  {
    id: "graphics-senior",
    name: "Senior",
    slug: "senior",
    description: "Low-latency pipeline, ресурсное управление и GPU/media scheduling с учетом аппаратных ограничений.",
    levelOrder: 3,
    requiredProjectCount: 0,
    directionId: "graphics",
  },
  {
    id: "hardware-junior",
    name: "Junior",
    slug: "junior",
    description: "Базовые разрешения, callbacks и понимание асинхронного характера hardware API.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "hardware",
  },
  {
    id: "hardware-middle",
    name: "Middle",
    slug: "middle",
    description: "Подключение/отключение, permission flows, lifecycle cleanup, foreground requirements и vendor variance.",
    levelOrder: 2,
    requiredProjectCount: 0,
    directionId: "hardware",
  },
  {
    id: "hardware-senior",
    name: "Senior",
    slug: "senior",
    description: "Надежные hardware workflows, protocol boundaries, recovery и безопасность данных.",
    levelOrder: 3,
    requiredProjectCount: 0,
    directionId: "hardware",
  },
  {
    id: "enterprise-junior",
    name: "Junior",
    slug: "junior",
    description: "Managed configuration, корпоративное распространение и базовые ограничения устройства.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "enterprise",
  },
  {
    id: "enterprise-middle",
    name: "Middle",
    slug: "middle",
    description: "Android Enterprise management modes, policy application, kiosk, rollout и поддержка парка устройств.",
    levelOrder: 2,
    requiredProjectCount: 0,
    directionId: "enterprise",
  },
  {
    id: "enterprise-senior",
    name: "Senior",
    slug: "senior",
    description: "Управление большим парком, политиками, rollout, observability и recovery с учетом compliance/security.",
    levelOrder: 3,
    requiredProjectCount: 0,
    directionId: "enterprise",
  },
  {
    id: "form_factors-junior",
    name: "Junior",
    slug: "junior",
    description: "Назначение платформ и базовые отличия UX/input моделей. Платформенные API, качество релиза и сложные ограничения — Middle/Senior.",
    levelOrder: 1,
    requiredProjectCount: 0,
    directionId: "form_factors",
  },
  {
    id: "form_factors-middle",
    name: "Middle",
    slug: "middle",
    description: "Практическое проектирование UI/input, интеграций, синхронизации, тестирования и соблюдения platform quality guidelines на выбранных форм-факторах.",
    levelOrder: 2,
    requiredProjectCount: 0,
    directionId: "form_factors",
  },
  {
    id: "form_factors-senior",
    name: "Senior",
    slug: "senior",
    description: "Стратегия общей платформы, различий UX, device capability boundaries, reliability, rollout и compliance для нескольких категорий устройств.",
    levelOrder: 3,
    requiredProjectCount: 0,
    directionId: "form_factors",
  },
];

export function getLevelsByDirection(directionId: string): Level[] {
  return levels
    .filter((level) => (level.directionId ?? "android") === directionId)
    .sort((a, b) => a.levelOrder - b.levelOrder);
}

export function getLevelById(id: string): Level | undefined {
  return levels.find((level) => level.id === id);
}

/** Legacy lookup: resolves a grade slug inside Android. */
export function getLevelBySlug(slug: string): Level | undefined {
  return levels.find((level) => (level.directionId ?? "android") === "android" && level.slug === slug);
}

export function getLevelByDirectionAndSlug(
  directionId: string,
  slug: string,
): Level | undefined {
  return levels.find(
    (level) =>
      (level.directionId ?? "android") === directionId && level.slug === slug,
  );
}

export function levelDirectionId(level: Level): string {
  return level.directionId ?? "android";
}
