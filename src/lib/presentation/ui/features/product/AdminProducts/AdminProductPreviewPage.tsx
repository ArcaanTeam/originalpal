import { notFound } from "next/navigation";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import AdminProductsPage from "./AdminProductsPage";

export default async function AdminProductPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/products");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [product, brands] = await Promise.all([
    adminProductCatalogDetails.read(id, session),
    adminProductCatalogDetails.listBrands(session),
  ]);
  if (!product) notFound();
  return (
    <AdminProductsPage
      mode="preview"
      productId={id}
      catalogPreview={{
        ...product.details,
        brand: brands.find(({ slug }) => slug === product.details.brandSlug)
          ?.name,
      }}
    />
  );
}
