import Link from "next/link";
import { connection } from "next/server";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readEditableFaq } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminFaqForm, { type FaqAction } from "./AdminFaqForm";

export default async function AdminFaqPage({ save }: { save: FaqAction }) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/faq");
  const items = await readEditableFaq();
  const labels = getDictionary().faq;
  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{labels.adminTitle}</h1>
        <Link
          href="/store/faq"
          className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
        >
          {labels.title}
        </Link>
      </header>
      <section
        className="space-y-3 rounded-xl border bg-card p-4"
        aria-labelledby="new-faq"
      >
        <h2 id="new-faq" className="font-semibold">
          {labels.newEntry}
        </h2>
        <AdminFaqForm save={save} translations={labels} />
      </section>
      {items.map((item) => (
        <details
          key={item.id}
          className="space-y-3 rounded-xl border bg-card p-4"
        >
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            {item.question} · {item.published ? labels.published : labels.draft}
          </summary>
          <AdminFaqForm
            key={JSON.stringify(item)}
            initial={item}
            save={save}
            translations={labels}
          />
        </details>
      ))}
    </main>
  );
}
