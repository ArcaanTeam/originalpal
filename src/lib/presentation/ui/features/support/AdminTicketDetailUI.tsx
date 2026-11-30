import Link from "next/link";
import type { ReactNode } from "react";
import type { StaffTicketView } from "./AdminTicketsUI";

const link =
  "inline-flex min-h-11 items-center font-semibold text-brand hover:underline";

export default function AdminTicketDetailUI({
  ticket,
  order,
  thread,
  form,
  translations: t,
}: {
  ticket: StaffTicketView;
  order?: { href: string; label: string };
  thread: { id: string; sender: string; date: string; body: string }[];
  form: ReactNode;
  translations: Record<"adminTitle" | "assignee" | "conversation", string>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-8">
      <Link href="/admin/support/tickets" className={link}>
        {t.adminTitle}
      </Link>
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{ticket.subject}</h1>
        <p>
          {ticket.status} · {ticket.priority}
        </p>
        <p className="text-sm text-muted-foreground">
          {ticket.customer} · <bdi>{ticket.mobile}</bdi> · {ticket.date}
        </p>
        <p className="text-sm">
          {t.assignee} · <bdi>{ticket.assignee}</bdi>
        </p>
        {order && (
          <Link href={order.href} className={link}>
            {order.label}
          </Link>
        )}
      </header>
      <section aria-labelledby="ticket-conversation" className="space-y-3">
        <h2 id="ticket-conversation" className="font-bold">
          {t.conversation}
        </h2>
        <ol className="space-y-3">
          {thread.map((message) => (
            <li key={message.id} className="rounded-xl border bg-card p-4">
              <p className="text-sm font-semibold">
                {message.sender} · {message.date}
              </p>
              <p className="mt-2 leading-7 wrap-break-word whitespace-pre-wrap">
                {message.body}
              </p>
            </li>
          ))}
        </ol>
      </section>
      {form}
    </main>
  );
}
