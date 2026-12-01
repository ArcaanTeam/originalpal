"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function StoreHomeOnly({
  children,
  includePublicPages = false,
}: {
  children: ReactNode;
  includePublicPages?: boolean;
}) {
  const pathname = usePathname();
  const publicPage =
    /^\/store\/(?:deals|compare|product|magazine|contact|faq|pages)(?:\/|$)/.test(
      pathname,
    );
  return pathname === "/store" || (includePublicPages && publicPage)
    ? children
    : null;
}
