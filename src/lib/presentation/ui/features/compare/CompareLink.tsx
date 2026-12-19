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

export default function CompareLink() {
  const items = useAtomValue(compareSelectionAtom);
  const pathname = usePathname();
  if (!items.length || pathname === "/store/compare") return null;
  return (
    <Link
      href={compareHref(items)}
      className="fixed end-4 bottom-24 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#087e68] px-4 text-sm font-bold text-white shadow-xl md:bottom-6"
    >
      <GitCompareArrows aria-hidden="true" size={18} />
      مقایسه محصولات ({number.format(items.length)} از{" "}
      {number.format(compareLimit)})
    </Link>
  );
}
