import { describe, expect, it, vi } from "vitest";
import { checkUserAllowlisted } from "./user-allowlist";

function response(status: number): Response {
  return { ok: status >= 200 && status < 300, status } as Response;
}

describe("checkUserAllowlisted", () => {
  it("reads the user's allowlist document with the ID token", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(response(200));

    await expect(checkUserAllowlisted("user-1", "id-token", fetchImpl)).resolves.toBe(
      "allowed",
    );

    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toContain("/allowedUsers/user-1");
    expect(init.headers.Authorization).toBe("Bearer id-token");
  });

  it.each([403, 404])("treats HTTP %s as not allowed", async (status) => {
    const fetchImpl = vi.fn().mockResolvedValue(response(status));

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
