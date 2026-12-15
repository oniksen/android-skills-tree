"use server";

import { revalidatePath } from "next/cache";
import {
  checkUserAllowlisted,
  setSessionCookie,
  verifyFirebaseIdToken,
} from "@/composition/server-services";

export type LoginResult =
  | { ok: true }
  | { ok: false; reason: "invalid-token" | "not-allowed" | "unavailable" };

/**
 * The client only proves *who* it is with a Firebase ID token; the server
 * derives the uid from the verified token and never trusts a uid sent as-is.
 * A registered account still has to be admitted by the Firestore rules, so
 * unknown users cannot open the platform by signing up.
 */
export async function login(idToken: string): Promise<LoginResult> {
  const session = await verifyFirebaseIdToken(idToken);
  if (!session) {
    return { ok: false, reason: "invalid-token" };
  }

  const access = await checkUserAllowlisted(session.uid, idToken);
  if (access !== "allowed") {
    return {
      ok: false,
      reason: access === "not-allowed" ? "not-allowed" : "unavailable",
    };
  }

  await setSessionCookie(session);
  revalidatePath("/");
  return { ok: true };
}
