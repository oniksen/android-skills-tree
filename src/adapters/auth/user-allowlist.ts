import { clientEnv } from "@/adapters/env/client";

export type AllowlistCheck = "allowed" | "not-allowed" | "unavailable";

/**
 * Asks Firestore whether `uid` has an `allowedUsers/{uid}` document, using the
 * user's own ID token so the security rules (`request.auth.uid == uid`) decide.
 * Admins grant access by creating that document with the Admin SDK; there is
 * no client write path.
 */
export async function checkUserAllowlisted(
  uid: string,
  idToken: string,
  fetchImpl: typeof fetch = fetch,
): Promise<AllowlistCheck> {
  const url =
    `https://firestore.googleapis.com/v1/projects/${clientEnv.projectId}` +
    `/databases/(default)/documents/allowedUsers/${encodeURIComponent(uid)}`;

  try {
    const response = await fetchImpl(url, {
      headers: { Authorization: `Bearer ${idToken}` },
      cache: "no-store",
    });

    if (response.ok) return "allowed";
    if (response.status === 403 || response.status === 404) return "not-allowed";
    return "unavailable";
  } catch {
    return "unavailable";
  }
}
