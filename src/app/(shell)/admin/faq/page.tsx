import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminFaqPage from "@/lib/presentation/ui/features/content/AdminFaqPage";
import { changeFaq } from "./actions";

export default function AdminFaqRoute() {
  return (
    <Suspense fallback={<p role="status">{getDictionary().faq.loading}</p>}>
      <AdminFaqPage save={changeFaq} />
    </Suspense>
  );
}
