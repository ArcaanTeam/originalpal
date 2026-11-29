import { describe, expect, it } from "vitest";
import { Permission } from "@/lib/domain/auth/permission";
import {
  getApiRoutePermissions,
  getPageRoutePermissions,
} from "@/lib/presentation/auth/route-permissions";

describe("route permissions", () => {
  it("does not protect placeholder pages", () => {
    expect(getPageRoutePermissions("/")).toBeNull();
    expect(getPageRoutePermissions("/login")).toBeNull();
  });

  it("protects admin user management page", () => {
    expect(getPageRoutePermissions("/admin/users")).toEqual([
      Permission.UsersManage,
    ]);
  });

  it("protects every commerce admin page", () => {
    expect(getPageRoutePermissions("/admin/dashboard")).toEqual([
      Permission.UsersManage,
    ]);
    expect(getPageRoutePermissions("/admin/orders/1048")).toEqual([
      Permission.ProductsManage,
    ]);
    expect(getPageRoutePermissions("/admin/products/new")).toEqual([
      Permission.ProductsManage,
    ]);
  });

  it("protects the review queue and moderation endpoint", () => {
    expect(getPageRoutePermissions("/admin/reviews")).toEqual([
      Permission.ProductsManage,
    ]);
    expect(getApiRoutePermissions("/api/admin/reviews")).toEqual([
      Permission.ProductsManage,
    ]);
  });

  it("protects users api routes", () => {
    expect(getApiRoutePermissions("/api/users")).toEqual([
      Permission.UsersManage,
    ]);
    expect(getApiRoutePermissions("/api/users/user-1/role")).toEqual([
      Permission.UsersManage,
    ]);
  });

  it("protects product management APIs and leaves catalog reads public", () => {
    expect(getApiRoutePermissions("/api/admin/products")).toEqual([
      Permission.ProductsManage,
    ]);
    expect(getApiRoutePermissions("/api/admin/products/product-1")).toEqual([
      Permission.ProductsManage,
    ]);
    expect(getApiRoutePermissions("/api/store/products")).toBeNull();
  });
});
