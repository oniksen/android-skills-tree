const DEFAULT_PATH = "/dashboard";

/**
 * Post-login redirects must stay on this origin: only a single-slash absolute
 * path is accepted, so `//evil.example` and `/\evil.example` cannot be used to
 * leave the app.
 */
export function safeRedirectPath(
  value: string | null | undefined,
  fallback: string = DEFAULT_PATH,
): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  if (value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return fallback;
  }
  return value;
}
