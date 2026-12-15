import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ToastProvider } from "@/shared/lib/toast-context";
import { getSkillById } from "@/data";

const auth = vi.hoisted(() => ({
  current: { uid: null as string | null, loading: false },
}));

vi.mock("@/hooks/useFirebaseAuth", () => ({
  useFirebaseAuth: () => auth.current,
}));

vi.mock("@/hooks/useSkillDetail", () => ({
  useSkillDetail: () => ({
    subtopicState: {},
    subtopicPercent: 0,
    award: null,
    toggle: vi.fn(),
    levelUp: null,
    clearLevelUp: vi.fn(),
  }),
}));

import CategorySkillBlock from "./CategorySkillBlock";

const skill = getSkillById("junior-osnovy-perem")!;

function render(authState: { uid: string | null; loading: boolean }) {
  auth.current = authState;
  return renderToStaticMarkup(
    <ToastProvider>
      <CategorySkillBlock
        directionId="android"
        slug="junior"
        skill={skill}
        readonly
        disabled={false}
      />
    </ToastProvider>,
  );
}

describe("CategorySkillBlock", () => {
  it("hides interview questions while signed out", () => {
    const html = render({ uid: null, loading: false });

    expect(html).not.toContain("Вопросы на собеседовании");
  });

  it("shows interview questions once signed in", () => {
    const html = render({ uid: "user-1", loading: false });

    expect(html).toContain("Вопросы на собеседовании");
  });
});
