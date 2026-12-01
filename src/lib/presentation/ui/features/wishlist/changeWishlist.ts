"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ApplicationError } from "@/lib/application/errors";
import { setWishlistItemUseCase } from "@/lib/application/usecase/wishlist/setWishlistItem";
import {
  addWishlistItem,
  removeWishlistItem,
  removeAllWishlistItems,
} from "@/lib/infrastructure/persistence/customer/drizzleWishlist";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";

const setWishlistItem = setWishlistItemUseCase({
  add: addWishlistItem,
  remove: removeWishlistItem,
});

export async function changeWishlist(
  productId: string,
  previous: { saved: boolean; error?: string },
  form: FormData,
): Promise<{ saved: boolean; error?: string }> {
  const customer = await customerFromCookies();
  if (!customer)
    return {
      ...previous,
      error: "برای تغییر علاقه‌مندی‌ها وارد حساب کاربری شوید.",
    };

  const id = z.uuid().safeParse(productId);
  const operation = form.get("operation");
  if (!id.success || (operation !== "save" && operation !== "remove")) {
    return { ...previous, error: "درخواست نامعتبر است." };
  }

  const saved = operation === "save";
  try {
    await setWishlistItem(customer.id, id.data, saved);
  } catch (error) {
    if (!(error instanceof ApplicationError)) throw error;
    return { ...previous, error: "این محصول دیگر در دسترس نیست." };
  }

  revalidatePath("/store/account/wishlist");
  return { saved };
}

export async function clearWishlist(
  _previous: { error?: string; saved?: boolean },
  form: FormData,
): Promise<{ error?: string; saved?: boolean }> {
  const customer = await customerFromCookies();
  if (!customer)
    return { error: "برای تغییر علاقه‌مندی‌ها وارد حساب کاربری شوید." };
  if (form.get("confirmed") !== "yes")
    return { error: "حذف علاقه‌مندی‌ها باید تأیید شود." };

  await removeAllWishlistItems(customer.id);
  revalidatePath("/store/account/wishlist");
  return { saved: true };
}
