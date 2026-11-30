import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminTicketsPage from "@/lib/presentation/ui/features/support/AdminTicketsPage";

export default function AdminTicketsRoute(
  props: ComponentProps<typeof AdminTicketsPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().support.loading}</p>}>
      <AdminTicketsPage {...props} />
    </Suspense>
  );
}
