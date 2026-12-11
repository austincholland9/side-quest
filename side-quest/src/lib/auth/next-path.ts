/**
 * Only allow same-site relative paths as a post-sign-in destination, so a
 * crafted link can't bounce someone to another site.
 */
export function safeNextPath(value: unknown, fallback = "/"): string {
  if (typeof value !== "string" || value.length === 0 || value.length > 512) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  return value;
}

/** Paths that work without signing in. */
export function isPublicPath(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/i/") ||
    // Android reads /.well-known/assetlinks.json to verify the app.
    pathname.startsWith("/.well-known/")
  );
}
