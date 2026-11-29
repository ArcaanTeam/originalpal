"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import {
  useChangeGuestCart,
  useGuestCart,
} from "@/lib/presentation/data/feature/cart/useGuestCart";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

const labels = getDictionary().cart;
const classes =
  "mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#087e68] px-4 text-sm font-bold text-white disabled:opacity-60";

export default function AddToGuestCart({ variantId }: { variantId: string }) {
  const { data } = useGuestCart();
  const { mutate, isPending, isSuccess } = useChangeGuestCart();
  if (
    data?.lines.some((line) => line.variantId === variantId) ||
    (!data && isSuccess)
  ) {
    return (
      <Link href="/store/cart" className={classes}>
        {labels.view}
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={isPending}
      className={classes}
      onClick={() => mutate({ action: "add", variantId })}
    >
      <ShoppingBag aria-hidden="true" size={17} />{" "}
      {isPending ? labels.saving : labels.add}
    </button>
  );
}
