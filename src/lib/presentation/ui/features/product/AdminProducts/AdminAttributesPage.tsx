import Link from "next/link";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";

export default async function AdminAttributesPage() {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/attributes");
  const rows = await adminProductCatalogDetails.listAttributes(session);
  return (
    <main className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">ویژگی‌های کاتالوگ</h1>
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
      >
        مدیریت ویژگی در محصولات
      </Link>
      <CollectionTable
        label="ویژگی‌های کاتالوگ"
        columns={[
          { key: "label", label: "ویژگی", searchable: true, sortable: true },
          { key: "key", label: "شناسه", searchable: true, sortable: true },
          { key: "product", label: "محصول", searchable: true, sortable: true },
          { key: "value", label: "مقدار", searchable: true, sortable: true },
          {
            key: "filterable",
            label: "قابل استفاده در فیلتر",
            options: ["بله", "خیر"].map((value) => ({ value, label: value })),
          },
        ]}
        rows={rows.map((row) => ({
          id: `${row.productId}:${row.key}`,
          values: {
            label: row.label,
            key: row.key,
            product: row.name,
            value: row.value,
            filterable: row.filterable ? "بله" : "خیر",
          },
          cells: {
            key: <bdi>{row.key}</bdi>,
            product: (
              <Link
                href={`/admin/products/${row.productId}/catalog#catalog-attributes`}
                className="inline-flex min-h-11 items-center text-brand hover:underline"
              >
                {row.name}
              </Link>
            ),
          },
        }))}
      />
    </main>
  );
}
