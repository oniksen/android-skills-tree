/**
 * Route-level access policy enforced by `src/proxy.ts`.
 *
 * The platform is closed to unauthenticated visitors: only the login page (and
 * the public manifest) may be opened without a session. Everything else,
 * including the skill tree and study material, requires a signed-in user that
 * has been admitted by the Firestore allowlist.
 */

const PUBLIC_PATHS = new Set(["/", "/login", "/manifest.webmanifest"]);

function normalize(pathname: string): string {
  if (!pathname.startsWith("/")) return `/${pathname}`;
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "");
  }
  return pathname;
}

export function isProtectedPath(pathname: string): boolean {
  const path = normalize(pathname);

  if (PUBLIC_PATHS.has(path)) return false;
  if (path.startsWith("/login/")) return false;

  return true;
}
