import { describe, expect, it } from "vitest";
import { buildRoadmapGraph, STRICT_LINK_KINDS } from "./roadmap-graph";
import { getSkillsByLevelId } from "@/data/skills";
import { getLevelsByDirection } from "@/data/levels";
import type { RoadmapLink } from "@/data/roadmap-links";

function completedMap(skillId: string) {
  const skill = getSkillsByLevelId("junior").find((item) => item.id === skillId);
  if (!skill) throw new Error(`missing skill ${skillId}`);
  return {
    [skillId]: {
      subtopics: Object.fromEntries(skill.subtopics.map((name) => [name, true])),
    },
  };
}

describe("buildRoadmapGraph", () => {
  it("includes every skill of the direction across grades", () => {
    const graph = buildRoadmapGraph({ directionId: "android", assessmentMap: {}, links: [] });
    const expected = getLevelsByDirection("android").flatMap((level) =>
      getSkillsByLevelId(level.id),
    );
    expect(graph.nodes).toHaveLength(expected.length);
  });

  it("scopes the graph to one grade when levelId is passed", () => {
    const graph = buildRoadmapGraph({ levelId: "junior", assessmentMap: {}, links: [] });
    expect(graph.nodes).toHaveLength(getSkillsByLevelId("junior").length);
  });

  it("assigns done, in-progress and remaining", () => {
    const skillId = "junior-osnovy-perem";
    const skill = getSkillsByLevelId("junior").find((item) => item.id === skillId);
    if (!skill) throw new Error("missing skill");
    const partial = { [skillId]: { subtopics: { [skill.subtopics[0]]: true } } };

    const empty = buildRoadmapGraph({ levelId: "junior", assessmentMap: {}, links: [] });
    const started = buildRoadmapGraph({ levelId: "junior", assessmentMap: partial, links: [] });
    const done = buildRoadmapGraph({
      levelId: "junior",
      assessmentMap: completedMap(skillId),
      links: [],
    });

    const find = (graph: ReturnType<typeof buildRoadmapGraph>) =>
      graph.nodes.find((node) => node.skillId === skillId);
    expect(find(empty)?.status).toBe("remaining");
    expect(find(started)?.status).toBe("in-progress");
    expect(find(done)?.status).toBe("done");
  });

  it("carries requiredForLevelUp and the grade slug", () => {
    const graph = buildRoadmapGraph({ directionId: "android", assessmentMap: {}, links: [] });
    const required = getSkillsByLevelId("junior").find((skill) => skill.requiredForLevelUp);
    const optional = getSkillsByLevelId("junior").find((skill) => !skill.requiredForLevelUp);
    expect(graph.nodes.find((node) => node.skillId === required?.id)?.requiredForLevelUp).toBe(true);
    expect(graph.nodes.find((node) => node.skillId === optional?.id)?.requiredForLevelUp).toBe(false);
    expect(graph.nodes.find((node) => node.skillId === required?.id)?.grade).toBe("junior");
  });

  it("keeps only edges whose endpoints are in the graph", () => {
    const links: RoadmapLink[] = [
      { from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "prerequisite" },
      { from: "junior-osnovy-tipy", to: "middle-kotlin-generics", kind: "prerequisite" },
      { from: "unknown", to: "junior-osnovy-tipy", kind: "prerequisite" },
    ];
    const graph = buildRoadmapGraph({ levelId: "junior", assessmentMap: {}, links });
    expect(graph.edges).toEqual([
      { from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "prerequisite" },
    ]);
  });

  it("keeps cross-grade edges when the whole direction is shown", () => {
    const links: RoadmapLink[] = [
      { from: "junior-osnovy-perem", to: "middle-kotlin-generics", kind: "prerequisite" },
    ];
    const graph = buildRoadmapGraph({ directionId: "android", assessmentMap: {}, links });
    expect(graph.edges).toEqual(links);
  });

  it("lays strict edges from lower to higher layers", () => {
    const links: RoadmapLink[] = [
      { from: "junior-osnovy-perem", to: "junior-osnovy-tipy", kind: "prerequisite" },
      { from: "junior-osnovy-tipy", to: "junior-osnovy-uslov", kind: "progression" },
    ];
    const graph = buildRoadmapGraph({ directionId: "android", assessmentMap: {}, links });
    const layer = new Map(graph.nodes.map((node) => [node.skillId, node.layer]));

    for (const edge of graph.edges) {
      if (!STRICT_LINK_KINDS.includes(edge.kind)) continue;
      expect(layer.get(edge.to)!).toBeGreaterThan(layer.get(edge.from)!);
    }
  });

  it("gives every node a non-negative row inside its layer", () => {
    const graph = buildRoadmapGraph({ directionId: "android", assessmentMap: {}, links: [] });
    for (const node of graph.nodes) {
      expect(node.layer).toBeGreaterThanOrEqual(0);
      expect(node.row).toBeGreaterThanOrEqual(0);
    }
  });

  it("does not alias caller link objects", () => {
    const link: RoadmapLink = {
      from: "junior-osnovy-perem",
      to: "junior-osnovy-tipy",
      kind: "prerequisite",
    };
    const graph = buildRoadmapGraph({
      levelId: "junior",
      assessmentMap: {},
      links: [link],
    });
    expect(graph.edges[0]).toEqual(link);
    expect(graph.edges[0]).not.toBe(link);
  });

  it("returns an empty graph for an unknown direction", () => {
    const graph = buildRoadmapGraph({ directionId: "unknown", assessmentMap: {}, links: [] });
    expect(graph.nodes).toEqual([]);
    expect(graph.edges).toEqual([]);
    expect(graph.layers).toBe(0);
  });
});
