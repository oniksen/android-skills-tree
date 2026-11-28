import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ clearUserStateCache: vi.fn() }));

vi.mock("@/adapters/firestore-client/state", () => ({
  clearUserStateCache: mocks.clearUserStateCache,
}));

import "@/composition/session-reset";
import { resetSession } from "@/shared/lib/session-reset";
import { userStateStore } from "@/shared/lib/user-state-store";

describe("composition session reset", () => {
  it("сбрасывает и live-store, и кэш адаптера", () => {
    const dispose = vi.spyOn(userStateStore, "disposeAll").mockImplementation(() => {});

    resetSession();

    expect(dispose).toHaveBeenCalledTimes(1);
    expect(mocks.clearUserStateCache).toHaveBeenCalledTimes(1);

    dispose.mockRestore();
  });
});
