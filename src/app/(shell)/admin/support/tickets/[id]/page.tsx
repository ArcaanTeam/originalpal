import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminTicketDetailPage from "@/lib/presentation/ui/features/support/AdminTicketDetailPage";
import { changeStaffTicket } from "./actions";

export default function AdminTicketDetailRoute(
  props: Omit<ComponentProps<typeof AdminTicketDetailPage>, "save">,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().support.loading} />}
    >
      <AdminTicketDetailPage {...props} save={changeStaffTicket} />
    </Suspense>
  );
}
