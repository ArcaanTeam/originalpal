import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import {
  StoreMagazinePage,
  type MagazineSearchParams,
} from "@/lib/presentation/ui/features/content/StoreMagazinePages";
import StoreNewsletterForm from "@/lib/presentation/ui/features/content/StoreNewsletterForm";
import { publicMetadata } from "@/app/store/publicMetadata";
import { submitNewsletter } from "../newsletter-actions";

const labels = getDictionary().magazine;
export function generateMetadata() {
  const d = getDictionary();
  return publicMetadata("/store/magazine", {
    title: d.magazine.title,
    description: d.storeSeo.magazine,
  });
}

export default function StoreMagazineRoute({
  searchParams,
}: {
  searchParams: MagazineSearchParams;
}) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <StoreMagazinePage
        searchParams={searchParams}
        newsletter={
          <StoreNewsletterForm
            submit={submitNewsletter}
            translations={getDictionary().newsletter}
          />
        }
      />
    </Suspense>
  );
}
