import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import {
  StoreMagazinePage,
  type MagazineSearchParams,
} from "@/lib/presentation/ui/features/content/StoreMagazinePages";

const labels = getDictionary().magazine;
export const metadata: Metadata = { title: labels.title };

export default function StoreMagazineRoute({
  searchParams,
}: {
  searchParams: MagazineSearchParams;
}) {
  return (
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <StoreMagazinePage searchParams={searchParams} />
    </Suspense>
  );
}
