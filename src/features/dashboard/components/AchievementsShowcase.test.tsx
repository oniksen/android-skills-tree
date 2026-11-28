import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AchievementsShowcase from "./AchievementsShowcase";
import type { AchievementDef } from "@/data/achievements";
import type { Achievement } from "@/types";

const catalog: AchievementDef[] = [
  {
    id: "streak:7",
    type: "streak_7",
    title: "Стрик 7 дней",
    icon: "🔥",
    condition: "Занимайся 7 дней подряд",
    matches: (a) => a.type === "streak_7",
  },
  {
    id: "streak:30",
    type: "streak_30",
    title: "Стрик 30 дней",
    icon: "🔥",
    condition: "Занимайся 30 дней подряд",
    matches: (a) => a.type === "streak_30",
  },
];

const achievements: Achievement[] = [
  {
    id: "streak-7",
    type: "streak_7",
    metadata: {},
    achievedAt: new Date("2026-11-20T00:00:00Z"),
  },
];

describe("AchievementsShowcase", () => {
  it("shows earned achievements and the closest unearned one", () => {
    const html = renderToStaticMarkup(
      <AchievementsShowcase
        catalog={catalog}
        earnedIds={["streak:7"]}
        achievements={achievements}
        assessmentMap={{}}
        longestStreak={20}
        projectMap={{}}
      />,
    );

    expect(html).toContain("Стрик 7 дней");
    expect(html).toContain("На подходе");
    expect(html).toContain("Стрик 30 дней");
    expect(html).toContain("67%");
    expect(html).toContain("/achievements");
  });

  it("limits the compact variant to the two most recent earned badges", () => {
    const extendedCatalog: AchievementDef[] = [
      ...catalog,
      {
        id: "streak:60",
        type: "streak_60",
        title: "Стрик 60 дней",
        icon: "🔥",
        condition: "Занимайся 60 дней подряд",
        matches: (a) => a.type === "streak_60",
      },
      {
        id: "streak:100",
        type: "streak_100",
        title: "Стрик 100 дней",
        icon: "🌋",
        condition: "Занимайся 100 дней подряд",
        matches: (a) => a.type === "streak_100",
      },
    ];
    const extendedAchievements: Achievement[] = [
      ...achievements,
      {
        id: "streak-30",
        type: "streak_30",
        metadata: {},
        achievedAt: new Date("2026-11-25T00:00:00Z"),
      },
      {
        id: "streak-60",
        type: "streak_60",
        metadata: {},
        achievedAt: new Date("2026-11-27T00:00:00Z"),
      },
      {
        id: "streak-100",
        type: "streak_100",
        metadata: {},
        achievedAt: new Date("2026-11-28T00:00:00Z"),
      },
    ];

    const html = renderToStaticMarkup(
      <AchievementsShowcase
        compact
        catalog={extendedCatalog}
        earnedIds={["streak:7", "streak:30", "streak:60", "streak:100"]}
        achievements={extendedAchievements}
        assessmentMap={{}}
        longestStreak={100}
        projectMap={{}}
      />,
    );

    expect((html.match(/получено/g) ?? []).length).toBe(2);
    expect(html).toContain("Стрик 100 дней");
    expect(html).not.toContain("Стрик 7 дней");
  });

  it("does not invent a next achievement when everything is earned", () => {
    const html = renderToStaticMarkup(
      <AchievementsShowcase
        catalog={catalog}
        earnedIds={["streak:7", "streak:30"]}
        achievements={achievements}
        assessmentMap={{}}
        longestStreak={40}
        projectMap={{}}
      />,
    );

    expect(html).not.toContain("На подходе");
  });
});
