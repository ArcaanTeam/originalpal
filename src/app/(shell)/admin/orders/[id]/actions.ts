"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readAdminOrder } from "@/lib/infrastructure/container";
import { sendOrderSms } from "@/lib/infrastructure/notification/orderSms";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleOrderRepository } from "@/lib/infrastructure/persistence/order/drizzleOrderRepository";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";

export async function archiveOrder(
  id: string,
  _previous: string,
  _form: FormData,
) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/orders");
  if (
    !z.uuid().safeParse(id).success ||
    !(await new DrizzleOrderRepository(getDb()).archiveForStaff(id))
  ) {
    return "حذف از فهرست فقط برای سفارش لغوشده یا تحویل‌شده ممکن است.";
  }
  revalidatePath("/admin/orders");
  redirect("/admin/orders");
}

export async function sendOrderMessage(
  id: string,
  _previous: string,
  form: FormData,
) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/orders");
  const parsed = z
    .object({ id: z.uuid(), message: z.string().trim().min(1).max(500) })
    .safeParse({ id, message: form.get("message") });
  if (!parsed.success) return "متن پیامک باید بین ۱ تا ۵۰۰ نویسه باشد.";
  const order = await readAdminOrder(parsed.data.id);
  const outcome = await sendOrderSms(order.address.mobile, parsed.data.message);
  if (outcome === "accepted") return "پیامک به سرویس ارسال تحویل شد.";
  if (outcome === "unavailable") return "سرویس پیامک هنوز تنظیم نشده است.";
  return "سرویس پیامک ارسال را تأیید نکرد.";
}
