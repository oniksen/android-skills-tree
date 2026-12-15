"use server";

import { revalidatePath } from "next/cache";
import {
  setSessionCookie,
  verifyFirebaseIdToken,
} from "@/composition/server-services";

/**
 * The client only proves *who* it is with a Firebase ID token; the server
 * derives the uid from the verified token and never trusts a uid sent as-is.
 */
export async function login(idToken: string): Promise<void> {
  const session = await verifyFirebaseIdToken(idToken);
  if (!session) {
    throw new Error("Invalid authentication token");
  }

  await setSessionCookie(session);
  revalidatePath("/");
}
