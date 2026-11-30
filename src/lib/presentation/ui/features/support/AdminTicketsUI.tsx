import Link from "next/link";

export interface StaffTicketView {
  id: string;
  subject: string;
  status: string;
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
  previousHref,
  nextHref,
  translations: t,
}: {
  tickets: StaffTicketView[];
  previousHref?: string;
  nextHref?: string;
  translations: Record<"adminTitle" | "empty" | "previous" | "next", string>;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-8">
      <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
      {tickets.length ? (
        <ul className="space-y-3">
          {tickets.map((ticket) => (
            <li key={ticket.id} className="rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/admin/support/tickets/${ticket.id}`}
                  className={link}
                >
                  {ticket.subject}
                </Link>
                <span className="text-sm">
                  {ticket.status} · {ticket.priority}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {ticket.customer} · <bdi>{ticket.mobile}</bdi> · {ticket.date}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card p-4">{t.empty}</p>
      )}
      <div className="flex gap-4">
        {previousHref && (
          <Link href={previousHref} className={link}>
            {t.previous}
          </Link>
        )}
        {nextHref && (
          <Link href={nextHref} className={link}>
            {t.next}
          </Link>
        )}
      </div>
    </main>
  );
}
