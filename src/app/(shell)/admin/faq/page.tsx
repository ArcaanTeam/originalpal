import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminFaqPage from "@/lib/presentation/ui/features/content/AdminFaqPage";
import { changeFaq } from "./actions";

export default function AdminFaqRoute() {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().faq.loading} />}
    >
      <AdminFaqPage save={changeFaq} />
    </Suspense>
  );
}
