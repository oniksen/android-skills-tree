import { getCategoriesByLevelId } from "@/data/categories";
import { getDirectionById } from "@/data/directions";
import { levelDirectionId, levels } from "@/data/levels";
import { getSkillsByLevelId } from "@/data/skills";
import type { RoadmapLink, RoadmapLinkKind } from "@/data/roadmap-links";
import { calcSkillCompletionPercent } from "./scoring";

export type RoadmapNodeStatus = "done" | "in-progress" | "remaining";

export interface RoadmapGraphNode {
  skillId: string;
  name: string;
  categoryId: string;
  categoryName: string;
  directionId: string;
  /** Grade slug (junior/middle/senior) of the skill's level. */
  grade: string;
  status: RoadmapNodeStatus;
  completionPercent: number;
  requiredForLevelUp: boolean;
  /** Topological layer over strict edges (prerequisite + progression). */
  layer: number;
  /** Row inside the layer. */
  row: number;
}

export interface RoadmapGraphEdge {
  from: string;
  to: string;
  kind: RoadmapLinkKind;
}

export interface RoadmapGraph {
  directionId: string;
  directionName: string;
  nodes: RoadmapGraphNode[];
  edges: RoadmapGraphEdge[];
  /** Number of topological layers (0 when empty). */
  layers: number;
}

export const STRICT_LINK_KINDS: RoadmapLinkKind[] = ["prerequisite", "progression"];

function getStatus(completionPercent: number): RoadmapNodeStatus {
  if (completionPercent === 100) return "done";
  if (completionPercent > 0) return "in-progress";
  return "remaining";
}

function isStrict(kind: RoadmapLinkKind): boolean {
  return STRICT_LINK_KINDS.includes(kind);
}

/**
 * Topological layering with longest-path depth. Strict edges define order;
 * soft links (recommended_before/related_to) never affect the layers.
 */
function assignLayers(
  nodeIds: string[],
  edges: RoadmapGraphEdge[],
): Map<string, number> {
  const layer = new Map(nodeIds.map((id) => [id, 0]));
  const outgoing = new Map<string, string[]>();
  const indegree = new Map(nodeIds.map((id) => [id, 0]));

  for (const edge of edges) {
    if (!isStrict(edge.kind)) continue;
    if (!layer.has(edge.from) || !layer.has(edge.to)) continue;
    outgoing.set(edge.from, [...(outgoing.get(edge.from) ?? []), edge.to]);
    indegree.set(edge.to, (indegree.get(edge.to) ?? 0) + 1);
  }

  const queue = nodeIds.filter((id) => (indegree.get(id) ?? 0) === 0);
  let head = 0;
  while (head < queue.length) {
    const id = queue[head];
    head += 1;
    for (const next of outgoing.get(id) ?? []) {
      layer.set(next, Math.max(layer.get(next) ?? 0, (layer.get(id) ?? 0) + 1));
      indegree.set(next, (indegree.get(next) ?? 1) - 1);
      if ((indegree.get(next) ?? 0) === 0) queue.push(next);
    }
  }

  return layer;
}

export function buildRoadmapGraph(params: {
  directionId?: string;
  /** Optional level id; omit to render every grade of the direction. */
  levelId?: string;
  assessmentMap: Record<string, { subtopics?: Record<string, boolean> }>;
  links: RoadmapLink[];
}): RoadmapGraph {
  const { levelId, assessmentMap, links } = params;
  const directionId =
    params.directionId ??
    (levelId
      ? levelDirectionId(levels.find((level) => level.id === levelId) ?? levels[0])
      : "android");
  const direction = getDirectionById(directionId);

  const directionLevels = levels
    .filter((level) => levelDirectionId(level) === directionId)
    .sort((a, b) => a.levelOrder - b.levelOrder);
  const selectedLevels = levelId
    ? directionLevels.filter((level) => level.id === levelId)
    : directionLevels;

  const levelBySlug = new Map(
    directionLevels.map((level) => [level.id, level.slug] as const),
  );

  const nodes: RoadmapGraphNode[] = [];

  for (const level of selectedLevels) {
    const levelSkills = getSkillsByLevelId(level.id);
    const levelCategories = getCategoriesByLevelId(level.id);

    for (const category of levelCategories) {
      const categorySkills = levelSkills
        .filter((skill) => skill.categoryId === category.id)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));

      for (const skill of categorySkills) {
        const completionPercent = calcSkillCompletionPercent(
          skill.id,
          assessmentMap[skill.id]?.subtopics,
        );
        nodes.push({
          skillId: skill.id,
          name: skill.name,
          categoryId: category.id,
          categoryName: category.name,
          directionId,
          grade: levelBySlug.get(level.id) ?? level.slug,
          status: getStatus(completionPercent),
          completionPercent,
          requiredForLevelUp: skill.requiredForLevelUp,
          layer: 0,
          row: 0,
        });
      }
    }
  }

  const nodeIds = new Set(nodes.map((node) => node.skillId));
  const categoryOrder = new Map(
    nodes.map((node, index) => [node.categoryId, index] as const),
  );
  const edges: RoadmapGraphEdge[] = links
    .filter((edge) => nodeIds.has(edge.from) && nodeIds.has(edge.to))
    .map(({ from, to, kind }) => ({ from, to, kind }));

  const layerMap = assignLayers(
    nodes.map((node) => node.skillId),
    edges,
  );

  const byLayer = new Map<number, RoadmapGraphNode[]>();
  for (const node of nodes) {
    node.layer = layerMap.get(node.skillId) ?? 0;
    byLayer.set(node.layer, [...(byLayer.get(node.layer) ?? []), node]);
  }

  for (const layerNodes of byLayer.values()) {
    layerNodes.sort(
      (a, b) =>
        (categoryOrder.get(a.categoryId) ?? 0) -
          (categoryOrder.get(b.categoryId) ?? 0) ||
        a.name.localeCompare(b.name),
    );
    layerNodes.forEach((node, row) => {
      node.row = row;
    });
  }

  return {
    directionId,
    directionName: direction?.name ?? directionId,
    nodes,
    edges,
    layers: byLayer.size,
  };
}
