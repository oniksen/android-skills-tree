import { describe, expect, it, vi } from "vitest";
import { checkUserAllowlisted } from "./user-allowlist";

function response(status: number): Response {
  return { ok: status >= 200 && status < 300, status } as Response;
}

describe("checkUserAllowlisted", () => {
  it("probes the user's own document with the ID token", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(200));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "allowed",
    );

    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toContain("/users/user-1/state/current");
    expect(init.headers.Authorization).toBe("Bearer id-token");
  });

  it("treats a missing document as allowed: the rules let the read through", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(404));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "allowed",
    );
  });

  it("treats a permission denial as not allowed", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(403));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "not-allowed",
    );
  });

  it.each([500, 429])("treats HTTP %s as unavailable", async (status) => {
    const fetchImpl = vi.fn().mockResolvedValue(response(status));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "unavailable",
    );
  });

  it("treats a network failure as unavailable", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("offline"));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "unavailable",
    );
  });
});
