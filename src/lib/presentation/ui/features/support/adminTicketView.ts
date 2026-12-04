import type { StaffTicketSummary } from "@/lib/application/port/support";
import type { Dictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import type { StaffTicketView } from "./AdminTicketsUI";

export function adminTicketView(
  ticket: StaffTicketSummary,
  labels: Dictionary["support"],
): StaffTicketView {
  return {
    id: ticket.id,
    subject: ticket.subject,
    statusKey: ticket.status,
    priorityKey: ticket.priority,
    status: labels.status[ticket.status],
    priority: labels.priority[ticket.priority],
    customer: ticket.customerName ?? labels.customerLabel,
    mobile: ticket.customerMobile,
    assignee: ticket.assigneeName ?? labels.unassigned,
    date: faDateTimeFormatter.format(ticket.createdAt),
  };
}
