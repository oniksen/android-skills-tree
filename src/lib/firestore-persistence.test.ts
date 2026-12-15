import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  terminate: vi.fn(),
  clear: vi.fn(),
}));

vi.mock("firebase/firestore", () => ({
  terminate: mocks.terminate,
  clearIndexedDbPersistence: mocks.clear,
}));

vi.mock("@/lib/firebase", () => ({
  db: { name: "mock-db" },
}));

import { clearFirestorePersistence } from "./firestore-persistence";

describe("clearFirestorePersistence", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.terminate.mockResolvedValue(undefined);
    mocks.clear.mockResolvedValue(undefined);
  });

  it("terminates the client before clearing the cache", async () => {
    const order: string[] = [];
    mocks.terminate.mockImplementation(async () => {
      order.push("terminate");
    });
    mocks.clear.mockImplementation(async () => {
      order.push("clear");
    });

    await expect(clearFirestorePersistence()).resolves.toBe(true);
    expect(order).toEqual(["terminate", "clear"]);
  });

  it("reports failure when the cache cannot be cleared", async () => {
    mocks.clear.mockRejectedValue(new Error("another tab is open"));

    await expect(clearFirestorePersistence()).resolves.toBe(false);
  });
});
