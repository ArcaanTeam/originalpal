import "server-only";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { unauthorized } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type {
  CatalogBrand,
  CatalogProductDetails,
  ProductCatalogDetailsRepository,
} from "@/lib/application/port/productCatalogDetails";
import { Permission } from "@/lib/domain/auth/permission";

export function manageProductCatalogDetails(
  repository: ProductCatalogDetailsRepository,
) {
  function authorize(session: VerifiedAccessToken | null) {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
  }

  return {
    read: (id: string, session: VerifiedAccessToken | null) => {
      authorize(session);
      return repository.read(id);
    },
    save: (
      id: string,
      details: CatalogProductDetails,
      session: VerifiedAccessToken | null,
    ) => {
      authorize(session);
      return repository.save(id, details);
    },
    listAttributes: (session: VerifiedAccessToken | null) => {
      authorize(session);
      return repository.listAttributes();
    },
    listBrands: (session: VerifiedAccessToken | null) => {
      authorize(session);
      return repository.listBrands();
    },
    deleteBrand: (slug: string, session: VerifiedAccessToken | null) => {
      authorize(session);
      return repository.deleteBrand(slug);
    },
    saveBrand: (brand: CatalogBrand, session: VerifiedAccessToken | null) => {
      authorize(session);
      return repository.saveBrand(brand);
    },
  };
}
