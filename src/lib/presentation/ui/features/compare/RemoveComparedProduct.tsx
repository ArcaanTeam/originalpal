"use client";

import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import { compareSelectionAtom } from "@/lib/presentation/data/feature/compare/compareSelectionAtom";
import { compareHref } from "@/lib/presentation/data/feature/compare/selection";

export default function RemoveComparedProduct({
  slug,
  selection,
  name,
}: {
  slug: string;
  selection: string[];
  name: string;
}) {
  const router = useRouter();
  const setSelection = useSetAtom(compareSelectionAtom);
  return (
    <button
      type="button"
      onClick={() => {
        setSelection((items) => items.filter((item) => item !== slug));
        router.replace(compareHref(selection.filter((item) => item !== slug)), {
          scroll: false,
        });
      }}
      aria-label={`حذف ${name} از مقایسه`}
      className="mt-2 min-h-11 text-sm font-semibold text-[#087e68]"
    >
      حذف از مقایسه
    </button>
  );
}
