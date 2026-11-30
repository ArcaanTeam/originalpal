"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function StoreHomeOnly({ children }: { children: ReactNode }) {
  return usePathname() === "/store" ? children : null;
}
