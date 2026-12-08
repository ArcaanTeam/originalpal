import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminTicketsPage from "@/lib/presentation/ui/features/support/AdminTicketsPage";

export default function AdminTicketsRoute(
  props: ComponentProps<typeof AdminTicketsPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().support.loading} />}
    >
      <AdminTicketsPage {...props} />
    </Suspense>
  );
}
