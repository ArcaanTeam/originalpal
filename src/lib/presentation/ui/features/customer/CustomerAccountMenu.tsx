"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Heart,
  MapPin,
  MessageSquare,
  RotateCcw,
  Star,
  UserRound,
  Wallet,
} from "lucide-react";

const links = [
  ["profile", "اطلاعات حساب", UserRound],
  ["orders", "سفارش‌های من", ClipboardList],
  ["returns", "درخواست‌های مرجوعی", RotateCcw],
  ["wishlist", "علاقه‌مندی‌ها", Heart],
  ["addresses", "نشانی‌های من", MapPin],
  ["wallet", "کیف پول", Wallet],
  ["reviews", "دیدگاه‌های من", Star],
  ["messages", "پیام‌ها", MessageSquare],
] as const;

export default function CustomerAccountMenu({
  variant,
}: {
  variant: "sidebar" | "grid";
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="بخش‌های حساب کاربری">
      <ul
        className={
          variant === "sidebar"
            ? "space-y-1"
            : "grid grid-cols-2 gap-2 sm:grid-cols-3"
        }
      >
        {links.map(([segment, label, Icon]) => {
          const href = `/store/account/${segment}`;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={
                  pathname === href
                    ? "page"
                    : pathname.startsWith(href + "/") ||
                        (segment === "orders" &&
                          pathname.startsWith("/store/orders/"))
                      ? "location"
                      : undefined
                }
                className="flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-[#145b4e] hover:bg-[#edf6f1] aria-[current=location]:bg-[#e4f2ea] aria-[current=page]:bg-[#e4f2ea]"
              >
                <Icon size={17} aria-hidden="true" className="shrink-0" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
