import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import ProductCatalogForm from "./ProductCatalogForm";

export default async function AdminProductCatalogPage({
  params,
  change,
}: {
  params: Promise<{ id: string }>;
  change(id: string, previous: string, form: FormData): Promise<string>;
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
    <main className="space-y-4 p-4">
      <Link
        href={`/admin/products/${id}/edit`}
        className="text-sm font-semibold text-brand hover:underline"
      >
        بازگشت به ویرایش محصول
      </Link>
      <h1 className="text-2xl font-bold">جزئیات کاتالوگ · {product.name}</h1>
      <ProductCatalogForm
        initial={product.details}
        brands={brands}
        change={change.bind(null, id)}
      />
    </main>
  );
}
