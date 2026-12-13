export interface Module {
  id: string;
  levelId: string;
  title: string;
  order: number;
  materialId?: string;
}

export const modules: Module[] = [
  { id: "junior-osnovy", levelId: "junior", title: "Основы программирования", order: 1, materialId: "osnovy-programmirovaniya-kotlin" },
  { id: "junior-kotlin", levelId: "junior", title: "Kotlin Basics", order: 2, materialId: "kotlin-basics" },
  { id: "junior-android", levelId: "junior", title: "Android Basics", order: 3, materialId: "android-basics" },
  { id: "junior-ui", levelId: "junior", title: "UI Basics (XML)", order: 4, materialId: "ui-basics" },
  { id: "junior-data", levelId: "junior", title: "Data & Storage Basics", order: 5, materialId: "data-and-storage-basics" },
  { id: "junior-async", levelId: "junior", title: "Асинхронность", order: 6, materialId: "asynchronous-basics" },
  { id: "junior-arch", levelId: "junior", title: "Архитектура", order: 7, materialId: "architecture-basics" },
  { id: "junior-nav", levelId: "junior", title: "Навигация и компоненты", order: 8, materialId: "navigaciya-i-komponenty" },
  { id: "junior-test", levelId: "junior", title: "Тестирование", order: 9, materialId: "testing-basics" },
  { id: "junior-tools", levelId: "junior", title: "Инструменты", order: 10, materialId: "tools-basics" },
  { id: "middle-kotlin", levelId: "middle", title: "Kotlin", order: 1 },
  { id: "middle-coroutines", levelId: "middle", title: "Coroutines & Flow", order: 2 },
  { id: "middle-components", levelId: "middle", title: "Android Components", order: 3 },
  { id: "middle-ui", levelId: "middle", title: "UI (Views + Compose)", order: 4 },
  { id: "middle-arch", levelId: "middle", title: "Architecture", order: 5 },
  { id: "middle-data", levelId: "middle", title: "Data Layer", order: 6 },
  { id: "middle-networking", levelId: "middle", title: "Networking", order: 7 },
  { id: "middle-di", levelId: "middle", title: "Dependency Injection", order: 8 },
  { id: "middle-test", levelId: "middle", title: "Testing", order: 9 },
  { id: "middle-tools", levelId: "middle", title: "Tools", order: 10 },
  { id: "strong-kotlin", levelId: "middle", title: "Kotlin Advanced", order: 11 },
  { id: "strong-flow", levelId: "middle", title: "Flow Deep Dive", order: 12 },
  { id: "strong-compose", levelId: "middle", title: "Compose Advanced", order: 13 },
  { id: "strong-arch", levelId: "middle", title: "Architecture", order: 14 },
  { id: "strong-data", levelId: "middle", title: "Data", order: 15 },
  { id: "strong-security", levelId: "middle", title: "Security", order: 16 },
  { id: "strong-perf", levelId: "middle", title: "Performance", order: 17 },
  { id: "senior-kotlin", levelId: "senior", title: "Kotlin Expert", order: 1 },
  { id: "senior-concurrency", levelId: "senior", title: "Concurrency Expert", order: 2 },
  { id: "senior-platform", levelId: "senior", title: "Android Platform Expert", order: 3 },
  { id: "senior-compose", levelId: "senior", title: "Compose Advanced", order: 4 },
  { id: "senior-arch", levelId: "senior", title: "Architecture & Design", order: 5 },
  { id: "senior-data", levelId: "senior", title: "Data Layer", order: 6 },
  { id: "senior-networking", levelId: "senior", title: "Networking", order: 7 },
  { id: "senior-di", levelId: "senior", title: "Dependency Injection", order: 8 },
  { id: "senior-perf", levelId: "senior", title: "Performance", order: 9 },
  { id: "senior-test", levelId: "senior", title: "Testing", order: 10 },
  { id: "senior-cicd", levelId: "senior", title: "CI/CD", order: 11 },
  { id: "senior-security", levelId: "senior", title: "Security", order: 12 },
  { id: "kmp-junior-core", levelId: "kmp-junior", title: "KMP: базовые понятия", order: 1 },
  { id: "kmp-middle-core", levelId: "kmp-middle", title: "KMP architecture, source sets и platform interop", order: 1 },
  { id: "kmp-senior-core", levelId: "kmp-senior", title: "KMP platform strategy, library design и эксплуатация", order: 1 },
  { id: "graphics-junior-core", levelId: "graphics-junior", title: "Graphics и multimedia: основы", order: 1 },
  { id: "graphics-middle-core", levelId: "graphics-middle", title: "Rendering pipeline, GPU и Media APIs", order: 1 },
  { id: "graphics-senior-core", levelId: "graphics-senior", title: "Realtime graphics и multimedia architecture", order: 1 },
  { id: "hardware-junior-core", levelId: "hardware-junior", title: "Hardware APIs: основы", order: 1 },
  { id: "hardware-middle-core", levelId: "hardware-middle", title: "Hardware integration и lifecycle", order: 1 },
  { id: "hardware-senior-core", levelId: "hardware-senior", title: "Hardware platform architecture и reliability", order: 1 },
  { id: "enterprise-junior-core", levelId: "enterprise-junior", title: "Enterprise Android: основы", order: 1 },
  { id: "enterprise-middle-core", levelId: "enterprise-middle", title: "Device management и enterprise deployment", order: 1 },
  { id: "enterprise-senior-core", levelId: "enterprise-senior", title: "Enterprise fleet architecture и compliance", order: 1 },
  { id: "form_factors-junior-core", levelId: "form_factors-junior", title: "Форм-факторы: основы Wear OS, TV и Car", order: 1 },
  { id: "form_factors-middle-core", levelId: "form_factors-middle", title: "Реализация приложений для Wear OS, TV и автомобилей", order: 1 },
  { id: "form_factors-senior-core", levelId: "form_factors-senior", title: "Архитектура продуктов для нескольких форм-факторов", order: 1 },
];

export function getModulesByLevelId(levelId: string): Module[] {
  return modules
    .filter((category) => category.levelId === levelId)
    .sort((a, b) => a.order - b.order);
}

export function getModuleById(id: string): Module | undefined {
  return modules.find((category) => category.id === id);
}
