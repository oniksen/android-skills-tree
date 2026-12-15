/**
 * Route-level access policy enforced by `src/proxy.ts`.
 *
 * The skill tree is browsable without an account, but study material and the
 * interview Q&A are not, and every main menu tab belongs to the signed-in
 * account area. Keeping this as a pure function makes the policy testable
 * without booting the proxy.
 */

/** Main menu tabs and their sub-pages. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/projects",
  "/roadmap",
  "/shop",
  "/quiz",
  "/achievements",
  "/profile",
] as const;

const TREE_PREFIX = "/tree";

function normalize(pathname: string): string {
  if (!pathname.startsWith("/")) return `/${pathname}`;
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "");
  }
  return pathname;
}

function matchesPrefix(path: string, prefix: string): boolean {
  return path === prefix || path.startsWith(`${prefix}/`);
}

export function isProtectedPath(pathname: string): boolean {
  const path = normalize(pathname);

  if (PROTECTED_PREFIXES.some((prefix) => matchesPrefix(path, prefix))) {
    return true;
  }

  if (matchesPrefix(path, TREE_PREFIX)) {
    // Only the study pages under the tree are private; levels, modules and
    // topics stay public so the curriculum can be browsed before signing in.
    return path.split("/").includes("study");
  }

  return false;
}
