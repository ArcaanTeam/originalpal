import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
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
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">مدیریت برندها</h1>
      <CatalogBrandForm change={change} />
      <CollectionTable
        label="برندها"
        columns={[
          {
            key: "displayId",
            label: "شناسه برند",
            searchable: true,
            sortable: true,
          },
          { key: "name", label: "نام برند", searchable: true, sortable: true },
          {
            key: "slug",
            label: "نشانی برند",
            searchable: true,
            sortable: true,
          },
          { key: "featured", label: "ترتیب نمایش", sortable: true },
          { key: "edit", label: "عملیات" },
        ]}
        rows={brands.map((brand) => ({
          id: brand.slug,
          values: {
            displayId: brand.displayId ?? null,
            name: brand.name,
            slug: brand.slug,
            featured: brand.featuredPosition,
          },
          cells: {
            displayId: brand.displayId?.toLocaleString("fa-IR", {
              useGrouping: false,
            }),
            slug: <bdi>{brand.slug}</bdi>,
            edit: (
              <details>
                <summary className="min-h-11 cursor-pointer">ویرایش</summary>
                <CatalogBrandForm
                  key={JSON.stringify(brand)}
                  brand={brand}
                  change={change}
                />
              </details>
            ),
          },
        }))}
      />
    </main>
  );
}
