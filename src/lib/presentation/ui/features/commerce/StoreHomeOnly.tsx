"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function StoreHomeOnly({
  children,
  includeDeals = false,
}: {
  children: ReactNode;
  includeDeals?: boolean;
}) {
  const pathname = usePathname();
  return pathname === "/store" || (includeDeals && pathname === "/store/deals")
    ? children
    : null;
}
