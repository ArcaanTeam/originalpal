import Link from "next/link";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";

export default async function AdminAttributesPage() {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/attributes");
  const rows = await adminProductCatalogDetails.listAttributes(session);
  const groups = Map.groupBy(rows, ({ key }) => key);
  return (
    <main className="space-y-4 p-4">
      <h1 className="text-2xl font-bold">ویژگی‌های کاتالوگ</h1>
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
      >
        مدیریت ویژگی در محصولات
      </Link>
      {groups.size === 0 && <p>هنوز ویژگی‌ای برای محصولات تعریف نشده است.</p>}
      <ul className="grid gap-3 md:grid-cols-2">
        {[...groups].map(([key, attributes]) => (
          <li key={key} className="min-w-0 rounded-xl border bg-card p-4">
            <h2 className="font-bold">
              {attributes[0].label}{" "}
              <bdi className="text-sm text-muted-foreground">{key}</bdi>
            </h2>
            <ul className="mt-2 divide-y">
              {attributes.map(({ productId, name, value, filterable }) => (
                <li key={productId} className="py-2">
                  <Link
                    href={`/admin/products/${productId}/catalog#catalog-attributes`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
                  >
                    {name}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {value}
                    {filterable && " · قابل استفاده در فیلتر"}
                  </p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </main>
  );
}
