"use server";

import { revalidatePath } from "next/cache";
import { saveCustomerAddress } from "@/lib/infrastructure/persistence/customer/drizzleCustomerAddresses";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import {
  parseCheckoutAddress,
  type SaveCheckoutAddressResult,
} from "@/lib/presentation/http/order/checkoutAddressForm";

export async function saveCheckoutAddress(
  form: FormData,
): Promise<SaveCheckoutAddressResult> {
  const customer = await customerFromCookies();
  if (!customer) return "signIn";
  const input = parseCheckoutAddress(form);
  if (!input) return "invalid";
  try {
    if (
      !(await saveCustomerAddress(
        customer.id,
        null,
        input.label,
        input.address,
      ))
    )
      return "limited";
  } catch {
    return "failed";
  }
  revalidatePath("/store/account/addresses");
  return "saved";
}
