"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  removeCustomerAddress,
  saveCustomerAddress,
  setDefaultCustomerAddress,
} from "@/lib/infrastructure/persistence/customer/drizzleCustomerAddresses";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { shippingAddressSchema } from "@/lib/presentation/http/order/shippingAddressSchema";

const addressInput = shippingAddressSchema.extend({
  label: z.string().trim().min(1).max(80),
  id: z.union([z.uuid(), z.literal("")]),
});

export async function changeAddress(
  _previous: string,
  form: FormData,
): Promise<string> {
  const customer = await customerFromCookies();
  if (!customer) return "برای تغییر نشانی وارد حساب کاربری شوید.";

  const operation = form.get("operation");
  if (operation === "delete") {
    const id = z.uuid().safeParse(form.get("id"));
    if (!id.success || !(await removeCustomerAddress(customer.id, id.data)))
      return "نشانی پیدا نشد.";
  } else if (operation === "default") {
    const id = z.uuid().safeParse(form.get("id"));
    if (!id.success || !(await setDefaultCustomerAddress(customer.id, id.data)))
      return "نشانی پیدا نشد.";
  } else if (operation === "save") {
    const parsed = addressInput.safeParse(Object.fromEntries(form));
    if (!parsed.success) return "اطلاعات نشانی را بررسی کنید.";
    const { id, label, ...address } = parsed.data;
    if (!(await saveCustomerAddress(customer.id, id || null, label, address)))
      return "نشانی ذخیره نشد. حداکثر ۲۰ نشانی می‌توانید ذخیره کنید.";
  } else {
    return "درخواست نامعتبر است.";
  }
  revalidatePath("/store/account/addresses");
  revalidatePath("/store/checkout/shipping");
  return "";
}
