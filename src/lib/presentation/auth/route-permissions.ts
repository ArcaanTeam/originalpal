import { Permission, type PermissionKey } from "@/lib/domain/auth/permission";

export const ROUTE_PERMISSIONS = {
  usersApi: [Permission.UsersManage],
  productsApi: [Permission.ProductsManage],
} as const satisfies Record<string, readonly PermissionKey[]>;

export type RoutePermissionScope = keyof typeof ROUTE_PERMISSIONS;

const API_ROUTE_PERMISSIONS: Record<string, readonly PermissionKey[]> = {
  "/api/users": ROUTE_PERMISSIONS.usersApi,
  "/api/admin/products": ROUTE_PERMISSIONS.productsApi,
};

const PAGE_ROUTE_PERMISSIONS: Record<string, readonly PermissionKey[]> = {
  "/admin": ROUTE_PERMISSIONS.usersApi,
  "/admin/users": ROUTE_PERMISSIONS.usersApi,
};

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function getPageRoutePermissions(
  pathname: string,
): readonly PermissionKey[] | null {
  const normalized = normalizePathname(pathname);
  const matchedRoute = Object.keys(PAGE_ROUTE_PERMISSIONS)
    .sort((a, b) => b.length - a.length)
    .find(
      (route) => normalized === route || normalized.startsWith(`${route}/`),
    );
  return matchedRoute ? PAGE_ROUTE_PERMISSIONS[matchedRoute] : null;
}

export function getApiRoutePermissions(
  pathname: string,
): readonly PermissionKey[] | null {
  const normalized = normalizePathname(pathname);

  if (normalized === "/api/users") {
    return API_ROUTE_PERMISSIONS[normalized] ?? null;
  }

  if (normalized === "/api/admin/products") {
    return API_ROUTE_PERMISSIONS[normalized] ?? null;
  }

  if (normalized.startsWith("/api/users/")) {
    return ROUTE_PERMISSIONS.usersApi;
  }

  if (normalized.startsWith("/api/admin/products/")) {
    return ROUTE_PERMISSIONS.productsApi;
  }

  return null;
}
