"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { saveCoupon } from "@/lib/infrastructure/persistence/pricing/adminCoupons";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { couponInput } from "@/lib/presentation/http/pricing/couponInput";

export async function changeCoupon(
  _previous: string,
  form: FormData,
): Promise<string> {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/coupons");
  const id = z.union([z.uuid(), z.literal("")]).safeParse(form.get("id"));
  const parsed = couponInput.safeParse({
    ...Object.fromEntries(form),
    productIds: form.getAll("productIds"),
    categoryIds: form.getAll("categoryIds"),
  });
  if (!id.success || !parsed.success) return "شرایط کوپن را بررسی کنید.";
  try {
    if (
      !(await saveCoupon(id.data || null, {
        ...parsed.data,
        active: form.get("active") === "on",
      }))
    )
      return "کوپن پیدا نشد.";
  } catch (error) {
    const code =
      error instanceof Error
        ? (error.cause as { code?: string } | undefined)?.code
        : undefined;
    if (code === "23505") return "این کد قبلاً استفاده شده است.";
    if (code === "23503")
      return "یکی از محصولات یا دسته‌بندی‌ها دیگر در دسترس نیست.";
    throw error;
  }

  revalidatePath("/admin/coupons");
  return "";
}
