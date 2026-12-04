import { expect, it } from "vitest";
import { Permission } from "@/lib/domain/auth/permission";
import { getAdminNavigation, activeAdminLink } from "./adminNavigation";

it("shows only routes the staff member can access", () => {
  expect(getAdminNavigation([])).toEqual([]);
  const links = getAdminNavigation([Permission.ProductsManage]).flatMap(
    ({ links }) => links.map(({ href }) => href),
  );
  expect(links).toContain("/admin/products");
  expect(links).toContain("/admin/inventory");
  expect(links).not.toContain("/admin/users");
  expect(links).not.toContain("/admin/support/tickets");
});

it("highlights nested product pages without matching unrelated paths", () => {
  expect(
    activeAdminLink("/admin/products/fixture/preview", "/admin/products"),
  ).toBe(true);
  expect(activeAdminLink("/admin/products-old", "/admin/products")).toBe(false);
});
