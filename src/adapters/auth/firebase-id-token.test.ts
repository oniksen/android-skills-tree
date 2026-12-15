import {
  SignJWT,
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  type JWK,
  type JWTVerifyGetKey,
} from "jose";
import { beforeAll, describe, expect, it } from "vitest";
import { clientEnv } from "@/adapters/env/client";
import { verifyFirebaseIdToken } from "./firebase-id-token";

const projectId = clientEnv.projectId;
const issuer = `https://securetoken.google.com/${projectId}`;

let keySet: JWTVerifyGetKey;
let privateKey: CryptoKey;
let foreignKeySet: JWTVerifyGetKey;
let foreignPrivateKey: CryptoKey;

async function signClaim(
  claims: Record<string, unknown>,
  options: { key?: CryptoKey; iss?: string; aud?: string; exp?: number } = {},
): Promise<string> {
  const exp = options.exp ?? Math.floor(Date.now() / 1000) + 3600;
  return new SignJWT({ ...claims, exp })
    .setProtectedHeader({ alg: "RS256", kid: "test-key" })
    .setIssuer(options.iss ?? issuer)
    .setAudience(options.aud ?? projectId)
    .setSubject((claims.sub as string | undefined) ?? "user-1")
    .setIssuedAt()
    .sign(options.key ?? privateKey);
}

beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  privateKey = pair.privateKey;
  const jwk: JWK = { ...(await exportJWK(pair.publicKey)), kid: "test-key", alg: "RS256" };
  keySet = createLocalJWKSet({ keys: [jwk] });

  const foreign = await generateKeyPair("RS256");
  foreignPrivateKey = foreign.privateKey;
  const foreignJwk: JWK = {
    ...(await exportJWK(foreign.publicKey)),
    kid: "test-key",
    alg: "RS256",
  };
  foreignKeySet = createLocalJWKSet({ keys: [foreignJwk] });
});

describe("verifyFirebaseIdToken", () => {
  it("returns the uid and email of a valid Firebase ID token", async () => {
    const token = await signClaim({ sub: "user-1", email: "dev@example.com" });

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toEqual({
      uid: "user-1",
      email: "dev@example.com",
    });
  });

  it("returns a null email when the token has none", async () => {
    const token = await signClaim({ sub: "user-1" });

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toEqual({
      uid: "user-1",
      email: null,
    });
  });

  it("rejects a token for another Firebase project", async () => {
    const token = await signClaim({ sub: "user-1" }, { aud: "other-project" });

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toBeNull();
  });

  it("rejects a token from another issuer", async () => {
    const token = await signClaim(
      { sub: "user-1" },
      { iss: "https://securetoken.google.com/other-project" },
    );

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toBeNull();
  });

  it("rejects an expired token", async () => {
    const token = await signClaim(
      { sub: "user-1" },
      { exp: Math.floor(Date.now() / 1000) - 60 },
    );

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toBeNull();
  });

  it("rejects a token signed by an unknown key", async () => {
    const token = await signClaim({ sub: "user-1" }, { key: foreignPrivateKey });

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(token, foreignKeySet)).resolves.not.toBeNull();
  });

  it("rejects a token without a subject", async () => {
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "RS256", kid: "test-key" })
      .setIssuer(issuer)
      .setAudience(projectId)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey);

    await expect(verifyFirebaseIdToken(token, keySet)).resolves.toBeNull();
  });
});
