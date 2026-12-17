"use client";

import { usePathname } from "next/navigation";
import { Grid2X2, House, ShoppingBag, UserRound } from "lucide-react";
import Link from "./StoreLink";

const tabs = [
  { href: "/store", title: "خانه", Icon: House },
  { href: "/store/categories", title: "دسته‌ها", Icon: Grid2X2 },
  { href: "/store/cart", title: "سبد خرید", Icon: ShoppingBag },
  { href: "/store/account/profile", title: "حساب من", Icon: UserRound },
];

export default function StoreBrowseTabs({
  recovery = false,
}: {
  recovery?: boolean;
}) {
  const pathname = usePathname();
  const browseRoute =
    /^\/store(?:\/(?:deals|categories|category|search|compare)(?:\/.*)?)?$/.test(
      pathname,
    );
  if (recovery === browseRoute) return null;
  return (
    <div className="h-[calc(4rem+env(safe-area-inset-bottom))] sm:hidden">
      <nav
        aria-label="دسترسی سریع فروشگاه"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[#eeece7] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl"
      >
        {tabs.map(({ href, title, Icon }) => (
          <Link
            key={href}
            prefetch={false}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-[#56625d] aria-[current=page]:bg-[#edf6f1] aria-[current=page]:text-[#087e68]"
          >
            <Icon size={19} aria-hidden="true" />
            {title}
          </Link>
        ))}
      </nav>
    </div>
  );
}
