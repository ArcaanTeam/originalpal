import { Permission, type PermissionKey } from "@/lib/domain/auth/permission";

export const ROUTE_PERMISSIONS = {
  usersApi: [Permission.UsersManage],
  support: [Permission.SupportManage],
  content: [Permission.ContentManage],
  productsApi: [Permission.ProductsManage],
} as const satisfies Record<string, readonly PermissionKey[]>;

export type RoutePermissionScope = keyof typeof ROUTE_PERMISSIONS;

const API_ROUTE_PERMISSIONS: Record<string, readonly PermissionKey[]> = {
  "/api/users": ROUTE_PERMISSIONS.usersApi,
  "/api/admin/contact": ROUTE_PERMISSIONS.content,
  "/api/admin/support/tickets": ROUTE_PERMISSIONS.support,
  "/api/admin/orders": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/returns": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/reviews": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/shipping": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/inventory": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/categories": ROUTE_PERMISSIONS.productsApi,
  "/api/admin/catalog-media": [
    Permission.ProductsManage,
    Permission.ContentManage,
  ],
  "/api/admin/products": ROUTE_PERMISSIONS.productsApi,
};

const PAGE_ROUTE_PERMISSIONS: Record<string, readonly PermissionKey[]> = {
  "/admin/support/tickets": ROUTE_PERMISSIONS.support,
  "/admin/contact": ROUTE_PERMISSIONS.content,
  "/admin/faq": ROUTE_PERMISSIONS.content,
  "/admin/banners": ROUTE_PERMISSIONS.content,
  "/admin/footer": ROUTE_PERMISSIONS.content,
  "/admin/orders": ROUTE_PERMISSIONS.productsApi,
  "/admin/returns": ROUTE_PERMISSIONS.productsApi,
  "/admin/coupons": ROUTE_PERMISSIONS.productsApi,
  "/admin/reviews": ROUTE_PERMISSIONS.productsApi,
  "/admin": ROUTE_PERMISSIONS.usersApi,
  "/admin/shipping": ROUTE_PERMISSIONS.productsApi,
  "/admin/inventory": ROUTE_PERMISSIONS.productsApi,
  "/admin/attributes": ROUTE_PERMISSIONS.productsApi,
  "/admin/brands": ROUTE_PERMISSIONS.productsApi,
  "/admin/categories": ROUTE_PERMISSIONS.productsApi,
  "/admin/products": ROUTE_PERMISSIONS.productsApi,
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
  const matchedRoute = Object.keys(API_ROUTE_PERMISSIONS).find(
    (route) => normalized === route || normalized.startsWith(`${route}/`),
  );
  return matchedRoute ? API_ROUTE_PERMISSIONS[matchedRoute] : null;
}
