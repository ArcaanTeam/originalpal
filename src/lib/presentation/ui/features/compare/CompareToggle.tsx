"use client";

import { useAtom } from "jotai";
import { compareSelectionAtom } from "@/lib/presentation/data/feature/compare/compareSelectionAtom";
import {
  compareLimit,
  toggleSelection,
} from "@/lib/presentation/data/feature/compare/selection";

export default function CompareToggle({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  const [selection, setSelection] = useAtom(compareSelectionAtom);
  const selected = selection.includes(slug);
  const full = selection.length >= compareLimit;
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={full && !selected}
      onClick={() => setSelection((items) => toggleSelection(items, slug))}
      aria-label={`مقایسه ${name}`}
      className="mt-2 min-h-11 w-fit rounded-lg border border-[#dce9e4] px-3 text-sm font-semibold text-[#087e68] disabled:opacity-60"
    >
      {selected ? "حذف از مقایسه" : "افزودن به مقایسه"}
    </button>
  );
}
