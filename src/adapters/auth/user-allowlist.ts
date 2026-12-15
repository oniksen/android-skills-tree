import { clientEnv } from "@/adapters/env/client";

export type AllowlistCheck = "allowed" | "not-allowed" | "unavailable";

/**
 * Asks Firestore whether the security rules admit `uid`, by reading that
 * user's own state document with their ID token. The deployed rules keep the
 * allowlist of UIDs, so a denial surfaces as HTTP 403 while an admitted user
 * gets 200 (document exists) or 404 (nothing written yet).
 */
export async function checkUserAllowlisted(
  uid: string,
  idToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AllowlistCheck> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${clientEnv.projectId}` +
    `/databases/(default)/documents/users/${encodeURIComponent(uid)}/state/current`;

  try {
    const response = await fetchImpl(url, {
      headers: { Authorization: `Bearer ${idToken}` },
      cache: "no-store",
    });

    if (response.ok || response.status === 404) return "allowed";
    if (response.status === 403) return "not-allowed";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}
