"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAtomValue } from "jotai";
import { GitCompareArrows } from "lucide-react";
import { compareSelectionAtom } from "@/lib/presentation/data/feature/compare/compareSelectionAtom";
import {
  compareHref,
  compareLimit,
} from "@/lib/presentation/data/feature/compare/selection";

const number = new Intl.NumberFormat("fa-IR");

export default function CompareLink({
  floating = false,
}: {
  floating?: boolean;
}) {
  const items = useAtomValue(compareSelectionAtom);
  if (!items.length) return null;
  return (
    <Link
      href={compareHref(items)}
      className={
        floating
          ? "fixed end-4 bottom-24 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#087e68] px-4 text-sm font-bold text-white shadow-xl md:bottom-6"
          : "inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#dce9e4] px-3 text-sm font-semibold text-[#087e68]"
      }
    >
      <GitCompareArrows aria-hidden="true" size={18} />
      مقایسه محصولات ({number.format(items.length)} از{" "}
      {number.format(compareLimit)})
    </Link>
  );
}

export function FloatingCompareLink() {
  const pathname = usePathname();
  return pathname === "/store/compare" ? null : <CompareLink floating />;
}
