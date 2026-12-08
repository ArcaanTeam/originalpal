import type { AppRole } from "@/lib/domain/auth/role";

const origin = "https://local.invalid";

export function resolvePostLoginPath(
  redirectTo: string | null,
  role?: AppRole,
): string {
  const fallback = role === "Admin" ? "/admin/dashboard" : "/";
  if (!redirectTo?.startsWith("/")) return fallback;

  const url = URL.parse(redirectTo, origin);
  if (
    !url ||
    url.origin !== origin ||
    url.pathname.startsWith("//") ||
    /^\/login(?:\/|$)/.test(url.pathname)
  ) {
    return fallback;
  }

  if (role === "Admin" && url.pathname === "/") return fallback;
  return url.pathname + url.search + url.hash;
}
