"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { getAdminProduct } from "@/lib/infrastructure/container";
import { saveProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || null);
const fields = z.object({
  heading: optional(200),
  pageTitle: optional(120),
  coverTitle: optional(200),
  synonyms: optional(500),
  tags: optional(500),
  title: z
    .string()
    .trim()
    .max(120)
    .transform((value) => value || null),
  description: z
    .string()
    .trim()
    .max(320)
    .transform((value) => value || null),
  noindex: z.literal("on").optional().transform(Boolean),
});

export async function changeProductSeo(
  id: string,
  _previous: string,
  form: FormData,
): Promise<string> {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/products");
  const parsed = fields.safeParse(Object.fromEntries(form));
  if (!z.uuid().safeParse(id).success || !parsed.success)
    return "اطلاعات نمایش در جست‌وجو را بررسی کنید.";
  const product = await getAdminProduct(id).catch((error: unknown) => {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      return null;
    throw error;
  });
  if (!product) return "محصول پیدا نشد.";
  await saveProductSeo(id, parsed.data);
  revalidatePath(`/admin/products/${id}/edit`);
  revalidatePath(`/store/product/${product.slug}`);
  revalidatePath("/sitemap.xml");
  return "تنظیمات جست‌وجو ذخیره شد.";
}
