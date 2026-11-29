import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { getAdminProduct } from "@/lib/infrastructure/container";
import { readProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import ProductSeoForm from "./ProductSeoForm";

export default async function AdminProductSeoPage({
  params,
  change,
}: {
  params: Promise<{ id: string }>;
  change(id: string, previous: string, form: FormData): Promise<string>;
}) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/products");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const product = await getAdminProduct(id).catch((error: unknown) => {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      notFound();
    throw error;
  });
  const saved = await readProductSeo(id);
  const initial = {
    title: saved?.title ?? "",
    description: saved?.description ?? "",
    noindex: saved?.noindex ?? false,
  };

  return (
    <main className="space-y-4">
      <Link
        href={`/admin/products/${id}/edit`}
        className="text-sm font-semibold text-brand hover:underline"
      >
        بازگشت به ویرایش محصول
      </Link>
      <h1 className="text-2xl font-bold">نمایش در جست‌وجو · {product.name}</h1>
      <ProductSeoForm
        key={JSON.stringify(initial)}
        change={change.bind(null, id)}
        initial={initial}
      />
    </main>
  );
}
