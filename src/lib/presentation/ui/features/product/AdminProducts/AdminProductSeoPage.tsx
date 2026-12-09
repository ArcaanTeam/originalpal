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
import { readProductVideoName } from "@/lib/infrastructure/persistence/product/productVideoRepository";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import ProductSeoForm from "./ProductSeoForm";
import ProductVideoField from "./ProductVideoField";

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
  const [saved, video] = await Promise.all([
    readProductSeo(id),
    readProductVideoName(id),
  ]);
  const initial = {
    heading: saved?.heading ?? "",
    pageTitle: saved?.pageTitle ?? "",
    coverTitle: saved?.coverTitle ?? "",
    synonyms: saved?.synonyms ?? "",
    tags: saved?.tags ?? "",
    title: saved?.title ?? "",
    description: saved?.description ?? "",
    noindex: saved?.noindex ?? false,
  };

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">نمایش در جست‌وجو · {product.name}</h2>
      <ProductSeoForm
        key={JSON.stringify(initial)}
        change={change.bind(null, id)}
        initial={initial}
        slug={product.slug}
      />
      <ProductVideoField id={id} initial={video} />
    </section>
  );
}
