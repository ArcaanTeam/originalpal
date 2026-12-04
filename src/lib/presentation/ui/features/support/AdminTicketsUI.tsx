import Link from "next/link";
import type { CollectionState } from "@/lib/application/collection/collection";
import { RoutedCollectionTable } from "@/lib/presentation/ui/components/ui/routed-collection-table";

export interface StaffTicketView {
  id: string;
  subject: string;
  status: string;
  statusKey: string;
  priorityKey: string;
  priority: string;
  customer: string;
  mobile: string;
  assignee: string;
  date: string;
}

const link =
  "inline-flex min-h-11 items-center font-semibold text-brand hover:underline";

export default function AdminTicketsUI({
  tickets,
  collection,
  statuses,
  priorities,
  translations: t,
}: {
  tickets: StaffTicketView[];
  collection: CollectionState;
  statuses: Record<string, string>;
  priorities: Record<string, string>;
  translations: Record<"adminTitle" | "empty" | "previous" | "next", string>;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-8">
      <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
      <RoutedCollectionTable
        state={collection}
        label={t.adminTitle}
        empty={t.empty}
        columns={[
          { key: "subject", label: "موضوع", searchable: true, sortable: true },
          {
            key: "status",
            label: "وضعیت",
            sortable: true,
            options: Object.entries(statuses).map(([value, label]) => ({
              value,
              label,
            })),
          },
          {
            key: "priority",
            label: "اولویت",
            sortable: true,
            options: Object.entries(priorities).map(([value, label]) => ({
              value,
              label,
            })),
          },
          { key: "customer", label: "مشتری", searchable: true, sortable: true },
          { key: "mobile", label: "شماره همراه", searchable: true },
          { key: "assignee", label: "مسئول", searchable: true },
          { key: "date", label: "تاریخ", sortable: true },
        ]}
        rows={tickets.map((ticket) => ({
          id: ticket.id,
          values: {
            ...ticket,
            status: ticket.statusKey,
            priority: ticket.priorityKey,
          },
          cells: {
            status: ticket.status,
            priority: ticket.priority,
            subject: (
              <Link
                href={`/admin/support/tickets/${ticket.id}`}
                className={link}
              >
                {ticket.subject}
              </Link>
            ),
            mobile: <bdi>{ticket.mobile}</bdi>,
          },
        }))}
      />
    </main>
  );
}
