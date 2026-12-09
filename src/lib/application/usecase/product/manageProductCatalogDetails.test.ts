import { expect, it, vi } from "vitest";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { ProductCatalogDetailsRepository } from "@/lib/application/port/productCatalogDetails";
import { manageProductCatalogDetails } from "./manageProductCatalogDetails";

const session = { sub: "staff", role: "Member" } as VerifiedAccessToken;

it("rejects catalog reads and writes before reaching persistence for a restricted account", () => {
  const repository = {
    read: vi.fn(),
    save: vi.fn(),
    listBrands: vi.fn(),
    listAttributes: vi.fn(),
    saveBrand: vi.fn(),
    deleteBrand: vi.fn(),
  } satisfies ProductCatalogDetailsRepository;
  const catalog = manageProductCatalogDetails(repository);
  expect(() => catalog.read("product", session)).toThrow(
    "insufficient permissions",
  );
  expect(() =>
    catalog.saveBrand(
      {
        slug: "demo",
        name: "Demo",
        featuredPosition: null,
      },
      session,
    ),
  ).toThrow("insufficient permissions");
  expect(repository.read).not.toHaveBeenCalled();
  expect(repository.saveBrand).not.toHaveBeenCalled();
});
