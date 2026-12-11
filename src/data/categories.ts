export interface Category {
  id: string;
  levelId: string;
  name: string;
  sortOrder: number;
}

export const categories: Category[] = [
  { id: "junior-osnovy", levelId: "junior", name: "Основы программирования", sortOrder: 1 },
  { id: "junior-kotlin", levelId: "junior", name: "Kotlin Basics", sortOrder: 2 },
  { id: "junior-android", levelId: "junior", name: "Android Basics", sortOrder: 3 },
  { id: "junior-ui", levelId: "junior", name: "UI Basics (XML)", sortOrder: 4 },
  { id: "junior-data", levelId: "junior", name: "Data & Storage Basics", sortOrder: 5 },
  { id: "junior-async", levelId: "junior", name: "Асинхронность", sortOrder: 6 },
  { id: "junior-arch", levelId: "junior", name: "Архитектура", sortOrder: 7 },
  { id: "junior-nav", levelId: "junior", name: "Навигация и компоненты", sortOrder: 8 },
  { id: "junior-test", levelId: "junior", name: "Тестирование", sortOrder: 9 },
  { id: "junior-tools", levelId: "junior", name: "Инструменты", sortOrder: 10 },
  { id: "middle-kotlin", levelId: "middle", name: "Kotlin", sortOrder: 1 },
  { id: "middle-coroutines", levelId: "middle", name: "Coroutines & Flow", sortOrder: 2 },
  { id: "middle-components", levelId: "middle", name: "Android Components", sortOrder: 3 },
  { id: "middle-ui", levelId: "middle", name: "UI (Views + Compose)", sortOrder: 4 },
  { id: "middle-arch", levelId: "middle", name: "Architecture", sortOrder: 5 },
  { id: "middle-data", levelId: "middle", name: "Data Layer", sortOrder: 6 },
  { id: "middle-networking", levelId: "middle", name: "Networking", sortOrder: 7 },
  { id: "middle-di", levelId: "middle", name: "Dependency Injection", sortOrder: 8 },
  { id: "middle-test", levelId: "middle", name: "Testing", sortOrder: 9 },
  { id: "middle-tools", levelId: "middle", name: "Tools", sortOrder: 10 },
  { id: "strong-kotlin", levelId: "middle", name: "Kotlin Advanced", sortOrder: 11 },
  { id: "strong-flow", levelId: "middle", name: "Flow Deep Dive", sortOrder: 12 },
  { id: "strong-compose", levelId: "middle", name: "Compose Advanced", sortOrder: 13 },
  { id: "strong-arch", levelId: "middle", name: "Architecture", sortOrder: 14 },
  { id: "strong-data", levelId: "middle", name: "Data", sortOrder: 15 },
  { id: "strong-security", levelId: "middle", name: "Security", sortOrder: 16 },
  { id: "strong-perf", levelId: "middle", name: "Performance", sortOrder: 17 },
  { id: "senior-kotlin", levelId: "senior", name: "Kotlin Expert", sortOrder: 1 },
  { id: "senior-concurrency", levelId: "senior", name: "Concurrency Expert", sortOrder: 2 },
  { id: "senior-platform", levelId: "senior", name: "Android Platform Expert", sortOrder: 3 },
  { id: "senior-compose", levelId: "senior", name: "Compose Advanced", sortOrder: 4 },
  { id: "senior-arch", levelId: "senior", name: "Architecture & Design", sortOrder: 5 },
  { id: "senior-data", levelId: "senior", name: "Data Layer", sortOrder: 6 },
  { id: "senior-networking", levelId: "senior", name: "Networking", sortOrder: 7 },
  { id: "senior-di", levelId: "senior", name: "Dependency Injection", sortOrder: 8 },
  { id: "senior-perf", levelId: "senior", name: "Performance", sortOrder: 9 },
  { id: "senior-test", levelId: "senior", name: "Testing", sortOrder: 10 },
  { id: "senior-cicd", levelId: "senior", name: "CI/CD", sortOrder: 11 },
  { id: "senior-security", levelId: "senior", name: "Security", sortOrder: 12 },
  { id: "kmp-junior-core", levelId: "kmp-junior", name: "KMP: базовые понятия", sortOrder: 1 },
  { id: "kmp-middle-core", levelId: "kmp-middle", name: "KMP architecture, source sets и platform interop", sortOrder: 1 },
  { id: "kmp-senior-core", levelId: "kmp-senior", name: "KMP platform strategy, library design и эксплуатация", sortOrder: 1 },
  { id: "graphics-junior-core", levelId: "graphics-junior", name: "Graphics и multimedia: основы", sortOrder: 1 },
  { id: "graphics-middle-core", levelId: "graphics-middle", name: "Rendering pipeline, GPU и Media APIs", sortOrder: 1 },
  { id: "graphics-senior-core", levelId: "graphics-senior", name: "Realtime graphics и multimedia architecture", sortOrder: 1 },
  { id: "hardware-junior-core", levelId: "hardware-junior", name: "Hardware APIs: основы", sortOrder: 1 },
  { id: "hardware-middle-core", levelId: "hardware-middle", name: "Hardware integration и lifecycle", sortOrder: 1 },
  { id: "hardware-senior-core", levelId: "hardware-senior", name: "Hardware platform architecture и reliability", sortOrder: 1 },
  { id: "enterprise-junior-core", levelId: "enterprise-junior", name: "Enterprise Android: основы", sortOrder: 1 },
  { id: "enterprise-middle-core", levelId: "enterprise-middle", name: "Device management и enterprise deployment", sortOrder: 1 },
  { id: "enterprise-senior-core", levelId: "enterprise-senior", name: "Enterprise fleet architecture и compliance", sortOrder: 1 },
  { id: "form_factors-junior-core", levelId: "form_factors-junior", name: "Форм-факторы: основы Wear OS, TV и Car", sortOrder: 1 },
  { id: "form_factors-middle-core", levelId: "form_factors-middle", name: "Реализация приложений для Wear OS, TV и автомобилей", sortOrder: 1 },
  { id: "form_factors-senior-core", levelId: "form_factors-senior", name: "Архитектура продуктов для нескольких форм-факторов", sortOrder: 1 },
];

export function getCategoriesByLevelId(levelId: string): Category[] {
  return categories
    .filter((category) => category.levelId === levelId)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}
