import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminTicketDetailPage from "@/lib/presentation/ui/features/support/AdminTicketDetailPage";
import { changeStaffTicket } from "./actions";

export default function AdminTicketDetailRoute(
  props: Omit<ComponentProps<typeof AdminTicketDetailPage>, "save">,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().support.loading}</p>}>
      <AdminTicketDetailPage {...props} save={changeStaffTicket} />
    </Suspense>
  );
}
