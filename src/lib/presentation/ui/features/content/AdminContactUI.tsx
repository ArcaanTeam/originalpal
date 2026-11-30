import Link from "next/link";

interface ContactView {
  id: string;
  subject: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

const pageLink =
  "inline-flex min-h-11 items-center font-semibold text-brand hover:underline";

export default function AdminContactUI({
  messages,
  previousHref,
  nextHref,
  translations: t,
}: {
  messages: ContactView[];
  previousHref?: string;
  nextHref?: string;
  translations: Record<"adminTitle" | "empty" | "previous" | "next", string>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-8">
      <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
      {messages.length === 0 ? (
        <p className="rounded-xl border bg-card p-4">{t.empty}</p>
      ) : (
        <ul className="space-y-3">
          {messages.map((message) => (
            <li key={message.id} className="rounded-xl border bg-card p-4">
              <details>
                <summary className="min-h-11 cursor-pointer py-2 font-semibold">
                  {message.subject}
                </summary>
                <p className="text-sm text-muted-foreground">
                  {message.name} · <bdi>{message.email}</bdi> · {message.date}
                </p>
                <p className="mt-3 text-sm leading-7 wrap-break-word whitespace-pre-wrap">
                  {message.message}
                </p>
              </details>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-4">
        {previousHref && (
          <Link href={previousHref} className={pageLink}>
            {t.previous}
          </Link>
        )}
        {nextHref && (
          <Link href={nextHref} className={pageLink}>
            {t.next}
          </Link>
        )}
      </div>
    </main>
  );
}
