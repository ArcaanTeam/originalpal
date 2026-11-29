"use server";

import { revalidatePath } from "next/cache";
import { normalizeDisplayName } from "@/lib/domain/customer/profile";
import { saveCustomerDisplayName } from "@/lib/infrastructure/persistence/customer/saveCustomerProfile";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";

export async function changeCustomerProfile(
  _previous: { error?: string; saved?: boolean },
  form: FormData,
): Promise<{ error?: string; saved?: boolean }> {
  const customer = await customerFromCookies();
  if (!customer) return { error: "برای ویرایش حساب دوباره وارد شوید." };

  const name = form.get("displayName");
  const normalized =
    typeof name === "string" && name.length <= 240
      ? normalizeDisplayName(name)
      : null;
  if (normalized === null) return { error: "نام را بررسی کنید." };
  if (!(await saveCustomerDisplayName(customer.id, normalized || null))) {
    return { error: "حساب کاربری پیدا نشد." };
  }

  revalidatePath("/store/account/profile");
  revalidatePath("/store/account/profile/edit");
  return { saved: true };
}
