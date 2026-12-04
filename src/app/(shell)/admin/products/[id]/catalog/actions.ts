"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApplicationError } from "@/lib/application/errors";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { catalogDetailsSchema } from "@/lib/presentation/http/product/catalogDetailsSchema";

export async function changeCatalogDetails(
  id: string,
  _previous: string,
  form: FormData,
) {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/products");
  const values = form.get("details");
  if (typeof values !== "string" || !z.uuid().safeParse(id).success)
    return "اطلاعات محصول معتبر نیست.";
  const parsed = z
    .string()
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Invalid JSON" });
        return z.NEVER;
      }
    })
    .pipe(catalogDetailsSchema)
    .safeParse(values);
  if (!parsed.success)
    return "تصویرها، شناسه‌ها و قیمت مدل‌ها را بررسی کنید. شناسه‌ها و نشانی تصویر باید یکتا باشند.";

  let slug: string;
  try {
    slug = await adminProductCatalogDetails.save(id, parsed.data, session);
  } catch (error) {
    if (error instanceof ApplicationError)
      return "محصول تغییر کرده است. صفحه را تازه‌سازی کنید و دوباره تلاش کنید.";
    const cause = (error as { cause?: { code?: string } })?.cause;
    if (cause?.code === "23505") return "این کد مدل قبلاً استفاده شده است.";
    if (cause?.code === "23503") return "برند انتخاب‌شده پیدا نشد.";
    throw error;
  }

  revalidatePath(`/admin/products/${id}/catalog`);
  revalidatePath(`/store/product/${slug}`);
  return "جزئیات محصول ذخیره شد.";
}
