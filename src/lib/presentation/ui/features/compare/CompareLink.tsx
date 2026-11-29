"use client";

import Link from "next/link";
import { useAtomValue } from "jotai";
import { compareSelectionAtom } from "@/lib/presentation/data/feature/compare/compareSelectionAtom";
import {
  compareHref,
  compareLimit,
} from "@/lib/presentation/data/feature/compare/selection";

const number = new Intl.NumberFormat("fa-IR");

export default function CompareLink() {
  const items = useAtomValue(compareSelectionAtom);
  if (!items.length) return null;
  return (
    <Link
      href={compareHref(items)}
      className="inline-flex min-h-11 items-center rounded-lg border border-[#dce9e4] px-3 text-sm font-semibold text-[#087e68]"
    >
      مقایسه محصولات ({number.format(items.length)} از{" "}
      {number.format(compareLimit)})
    </Link>
  );
}
