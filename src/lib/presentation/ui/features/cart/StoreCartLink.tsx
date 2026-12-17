"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useGuestCart } from "@/lib/presentation/data/feature/cart/useGuestCart";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

const label = getDictionary().cart.title;
const countFormat = new Intl.NumberFormat("fa-IR");

export default function StoreCartLink() {
  const count = useGuestCart().data?.itemCount ?? 0;
  return (
    <Link
      prefetch={false}
      href="/store/cart"
      aria-label={count ? `${label} (${countFormat.format(count)})` : label}
      className="relative grid size-11 place-items-center rounded-xl bg-white/10 text-white hover:bg-white/20"
    >
      <ShoppingBag aria-hidden="true" size={19} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -start-2 -top-1 min-w-5 rounded-full bg-[#f2ae49] px-1 text-center text-xs font-bold text-[#28332d]"
        >
          {countFormat.format(count)}
        </span>
      )}
    </Link>
  );
}
