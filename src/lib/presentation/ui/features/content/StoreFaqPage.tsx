import { connection } from "next/server";
import { Suspense } from "react";
import { readPublishedFaq } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreBrowseFooter from "@/lib/presentation/ui/features/commerce/StoreBrowseFooter";
import StoreFaqUI from "./StoreFaqUI";

export default async function StoreFaqPage() {
  await connection();
  const labels = getDictionary();
  return (
    <>
      <StoreFaqUI
        items={await readPublishedFaq()}
        translations={{ ...labels.faq, back: labels.store.backToStore }}
      />
      <Suspense>
        <StoreBrowseFooter />
      </Suspense>
    </>
  );
}
