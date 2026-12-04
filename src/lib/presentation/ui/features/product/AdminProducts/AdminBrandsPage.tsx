import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import CatalogBrandForm from "./CatalogBrandForm";

export default async function AdminBrandsPage({
  change,
}: {
  change(previous: string, form: FormData): Promise<string>;
}) {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/brands");
  const brands = await adminProductCatalogDetails.listBrands(session);
  return (
    <main className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">مدیریت برندها</h1>
      <CatalogBrandForm change={change} />
      {brands.map((brand) => (
        <CatalogBrandForm key={brand.slug} brand={brand} change={change} />
      ))}
    </main>
  );
}
