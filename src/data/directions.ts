export interface Direction {
  id: string;
  name: string;
  description: string;
}

export const directions: Direction[] = [
  {
    id: "android",
    name: "Android",
    description: "Основной Android/Kotlin-трек.",
  },
  {
    id: "kmp",
    name: "Kotlin Multiplatform",
    description: "Kotlin Multiplatform и Compose Multiplatform.",
  },
  {
    id: "form_factors",
    name: "Form factors",
    description: "Wear OS, TV и Android Auto.",
  },
  {
    id: "graphics",
    name: "Graphics",
    description: "Graphics, rendering и мультимедиа.",
  },
  {
    id: "hardware",
    name: "Hardware",
    description: "Hardware и platform APIs.",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Enterprise Android и managed devices.",
  },
];

export const DEFAULT_DIRECTION_ID = "android";

export function getDirectionById(id: string): Direction | undefined {
  return directions.find((direction) => direction.id === id);
}
