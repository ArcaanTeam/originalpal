"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ApplicationError,
  ApplicationErrorCode,
} from "@/lib/application/errors";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { getAdminProduct } from "@/lib/infrastructure/container";
import {
  removeProductDiscount,
  saveProductDiscount,
} from "@/lib/infrastructure/persistence/product/productDiscountWriter";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { discountInput } from "@/lib/presentation/http/pricing/discountInput";

export async function changeDiscount(
  id: string,
  _previous: string,
  form: FormData,
): Promise<string> {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/products");
  if (!z.uuid().safeParse(id).success) return "محصول پیدا نشد.";
  const product = await getAdminProduct(id).catch((error: unknown) => {
    if (
      error instanceof ApplicationError &&
      error.code === ApplicationErrorCode.NotFound
    )
      return null;
    throw error;
  });
  if (!product) return "محصول پیدا نشد.";

  const operation = form.get("operation");
  if (operation === "remove") {
    await removeProductDiscount(id);
  } else if (operation === "save") {
    const parsed = discountInput.safeParse(Object.fromEntries(form));
    if (!parsed.success) return "مقدار، سقف و بازهٔ زمانی تخفیف را بررسی کنید.";
    await saveProductDiscount(id, parsed.data);
  } else {
    return "درخواست نامعتبر است.";
  }

  revalidatePath(`/admin/products/${id}/discount`);
  revalidatePath(`/store/product/${product.slug}`);
  revalidatePath("/store/products");
  revalidatePath("/store");
  return "";
}
