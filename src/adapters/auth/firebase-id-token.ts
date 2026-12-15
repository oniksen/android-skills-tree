import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";
import { clientEnv } from "@/adapters/env/client";

export interface VerifiedFirebaseUser {
  uid: string;
  email: string | null;
}

/**
 * Google's public keys for Firebase ID tokens. `jose` caches them in memory,
 * so verification is local after the first fetch.
 */
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);

/**
 * Verifies a Firebase ID token the same way the Admin SDK does: signature,
 * issuer, audience and expiry. Returns `null` for anything invalid so callers
 * never trust a uid that came from the client.
 */
export async function verifyFirebaseIdToken(
  idToken: string,
  keySet: JWTVerifyGetKey = FIREBASE_JWKS,
): Promise<VerifiedFirebaseUser | null> {
  try {
    const { payload } = await jwtVerify(idToken, keySet, {
      issuer: `https://securetoken.google.com/${clientEnv.projectId}`,
      audience: clientEnv.projectId,
    });

    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      return null;
    }

    return {
      uid: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
    };
  } catch {
    return null;
  }
}
