/** @deprecated Use `./modules` (Module) instead. */
import { modules, getModuleById, getModulesByLevelId } from "./modules";
import type { Module } from "./modules";

/** @deprecated Use Module.title. */
export interface Category {
  id: string;
  levelId: string;
  name: string;
  sortOrder: number;
  materialId?: string;
}

function toCategory(m: Module): Category {
  return { id: m.id, levelId: m.levelId, name: m.title, sortOrder: m.order, materialId: m.materialId };
}

/** @deprecated Use modules. */
export const categories: Category[] = modules.map(toCategory);

/** @deprecated Use getModulesByLevelId. */
export function getCategoriesByLevelId(levelId: string): Category[] {
  return getModulesByLevelId(levelId).map(toCategory);
}

/** @deprecated Use getModuleById. */
export function getCategoryById(id: string): Category | undefined {
  const m = getModuleById(id);
  return m ? toCategory(m) : undefined;
}
