import Link from "next/link";
import type { ReactNode } from "react";

interface TicketView {
  id: string;
  subject: string;
  status: string;
  date: string;
  reply?: ReactNode;
  upload?: ReactNode;
  attachments: { href: string; label: string }[];
  order?: { href: string; label: string };
  messages: { id: string; sender: string; date: string; body: string }[];
}

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function CustomerTicketsUI({
  tickets,
  form,
  previousHref,
  nextHref,
  translations: t,
}: {
  tickets: TicketView[];
  form: ReactNode;
  previousHref?: string;
  nextHref?: string;
  translations: Record<
    | "title"
    | "account"
    | "newTicket"
    | "empty"
    | "attachments"
    | "previous"
    | "next",
    string
  >;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/store/account/profile" className={link}>
          {t.account}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <details className="space-y-3 rounded-xl border border-[#eeece7] bg-white px-4 py-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            {t.newTicket}
          </summary>
          <div className="pb-3">{form}</div>
        </details>
        {tickets.length ? (
          <ul className="space-y-3">
            {tickets.map((ticket) => (
              <li
                key={ticket.id}
                className="rounded-xl border border-[#eeece7] bg-white px-4 py-2"
              >
                <details>
                  <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                    {ticket.subject} · {ticket.status}
                  </summary>
                  <p className="text-sm text-[#56625d]">{ticket.date}</p>
                  {ticket.order && (
                    <Link href={ticket.order.href} className={link}>
                      {ticket.order.label}
                    </Link>
                  )}
                  <ol className="space-y-3 py-3">
                    {ticket.messages.map((message) => (
                      <li
                        key={message.id}
                        className="rounded-lg border border-[#eeece7] p-3"
                      >
                        <p className="text-sm font-semibold">
                          {message.sender}{" "}
                          <span className="font-normal text-[#56625d]">
                            · {message.date}
                          </span>
                        </p>
                        <p className="mt-1 leading-7 wrap-break-word whitespace-pre-wrap">
                          {message.body}
                        </p>
                      </li>
                    ))}
                  </ol>
                  {(ticket.attachments.length > 0 || ticket.upload) && (
                    <section
                      className="space-y-2 border-t py-3"
                      aria-labelledby={`attachments-${ticket.id}`}
                    >
                      <h2
                        id={`attachments-${ticket.id}`}
                        className="text-sm font-semibold"
                      >
                        {t.attachments}
                      </h2>
                      {ticket.attachments.length > 0 && (
                        <ul className="flex flex-wrap gap-x-4">
                          {ticket.attachments.map(({ href, label }) => (
                            <li key={href}>
                              <a className={link} href={href} download>
                                {label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                      {ticket.upload}
                    </section>
                  )}
                  {ticket.reply}
                </details>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {t.empty}
          </p>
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
      </div>
    </main>
  );
}
