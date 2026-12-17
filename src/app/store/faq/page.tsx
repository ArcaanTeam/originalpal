import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import StoreFaqPage from "@/lib/presentation/ui/features/content/StoreFaqPage";
import { publicMetadata } from "@/app/store/publicMetadata";

const labels = getDictionary().faq;
export function generateMetadata() {
  const d = getDictionary();
  return publicMetadata("/store/faq", {
    title: d.faq.title,
    description: d.faq.description,
  });
}

export default function StoreFaqRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <StoreFaqPage />
    </Suspense>
  );
}
