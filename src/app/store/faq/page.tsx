import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import StoreFaqPage from "@/lib/presentation/ui/features/content/StoreFaqPage";

const labels = getDictionary().faq;
export const metadata: Metadata = {
  title: labels.title,
  description: labels.description,
};

export default function StoreFaqRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <StoreFaqPage />
    </Suspense>
  );
}
