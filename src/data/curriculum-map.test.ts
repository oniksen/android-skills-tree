import { describe, expect, it } from "vitest";
import {
  SKILL_TO_THEME_ID,
  THEME_TO_SKILL_IDS,
  getAnchorSkillForTheme,
  getThemeForSkill,
} from "./curriculum-map";
import { curriculumThemes } from "./themes";
import { skills } from "./skills";

describe("curriculum map", () => {
  it("covers every curriculum theme", () => {
    for (const theme of curriculumThemes) {
      expect(THEME_TO_SKILL_IDS[theme.id], theme.id).toBeDefined();
      expect(THEME_TO_SKILL_IDS[theme.id].length, theme.id).toBeGreaterThan(0);
    }
  });

  it("returns the first mapped skill as the theme anchor", () => {
    for (const theme of curriculumThemes) {
      expect(getAnchorSkillForTheme(theme.id)).toBe(THEME_TO_SKILL_IDS[theme.id][0]);
    }
  });

  it("maps every platform skill to a theme", () => {
    for (const skill of skills) {
      expect(SKILL_TO_THEME_ID[skill.id], skill.id).toBeDefined();
      expect(getThemeForSkill(skill.id)).toBe(SKILL_TO_THEME_ID[skill.id]);
    }
  });

  it("keeps the primary theme of every skill consistent", () => {
    for (const skill of skills) {
      const themeId = SKILL_TO_THEME_ID[skill.id];
      expect(THEME_TO_SKILL_IDS[themeId]).toContain(skill.id);
    }
  });

  it("returns empty results for unknown ids", () => {
    expect(THEME_TO_SKILL_IDS["no-such-theme"]).toBeUndefined();
    expect(getThemeForSkill("no-such-skill")).toBeUndefined();
    expect(getAnchorSkillForTheme("no-such-theme")).toBeUndefined();
  });
});
