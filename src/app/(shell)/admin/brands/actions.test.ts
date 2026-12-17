import { expect, it, vi } from "vitest";
import { changeCatalogBrand } from "./actions";

const { remove, invalidate } = vi.hoisted(() => ({
  remove: vi.fn(),
  invalidate: vi.fn(),
}));
vi.mock("next/cache", () => ({ revalidatePath: invalidate }));
vi.mock("@/lib/infrastructure/auth/session", () => ({
  getSessionFromCookies: async () => ({ role: "Admin" }),
}));
vi.mock("@/lib/presentation/auth/require-route-access", () => ({
  assertPageRouteAccess: vi.fn(),
}));
vi.mock("@/lib/infrastructure/container", () => ({
  adminProductCatalogDetails: { deleteBrand: remove },
}));

it("reports all linked product numbers and only invalidates after deletion", async () => {
  const form = new FormData();
  form.set("intent", "delete");
  form.set("name", "نوا");
  form.set("slug", "nava");
  form.set("featuredPosition", "");
  remove.mockResolvedValueOnce([58, 112]).mockResolvedValueOnce([]);
  expect(await changeCatalogBrand("", form)).toContain("۵۸، ۱۱۲");
  expect(invalidate).not.toHaveBeenCalled();
  expect(await changeCatalogBrand("", form)).toBe("برند حذف شد.");
  expect(invalidate).toHaveBeenCalledWith("/admin/brands");
});
