import { modules } from "../modules";
import { levels } from "../levels";

import { juniorTopics } from "./junior";
import { middleTopics } from "./middle";
import { seniorTopics } from "./senior";
import { curriculumGapTopics } from "./curriculum-gaps";
import { kmpTopics } from "./kmp";
import { graphicsTopics } from "./graphics";
import { hardwareTopics } from "./hardware";
import { enterpriseTopics } from "./enterprise";
import { form_factorsTopics } from "./form_factors";

import type { Topic } from "./types";

export type { Topic, Difficulty } from "./types";

export const topics: Topic[] = [
  ...juniorTopics,
  ...middleTopics,
  ...seniorTopics,
  ...curriculumGapTopics,
  ...kmpTopics,
  ...graphicsTopics,
  ...hardwareTopics,
  ...enterpriseTopics,
  ...form_factorsTopics,
];

export function getTopicsByModuleId(moduleId: string): Topic[] {
  const moduleTopics = topics.filter((topic) => topic.moduleId === moduleId);
  // Topics are authored in curriculum order per module; sort by `order` when present.
  return moduleTopics.sort((a, b) => a.order - b.order);
}

export function getTopicById(id: string): Topic | undefined {
  return topics.find((topic) => topic.id === id);
}

export function getTopicsByLevelId(levelId: string): Topic[] {
  const levelModuleIds = modules.filter((m) => m.levelId === levelId).map((m) => m.id);
  return topics.filter((topic) => levelModuleIds.includes(topic.moduleId));
}

export function getTopicsByTrackId(trackId: string): Topic[] {
  const levelIds = new Set(
    modules
      .filter((m) => {
        const level = levels.find((item) => item.id === m.levelId);
        return (level?.directionId ?? "android") === trackId;
      })
      .map((m) => m.levelId),
  );
  return topics.filter((topic) => {
    const mod = modules.find((m) => m.id === topic.moduleId);
    return mod ? levelIds.has(mod.levelId) : false;
  });
}
