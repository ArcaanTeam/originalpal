import Link from "next/link";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreBrowseFooter from "@/lib/presentation/ui/features/commerce/StoreBrowseFooter";
import StoreContactForm, { type ContactAction } from "./StoreContactForm";

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function StoreContactPage({
  submit,
}: {
  submit: ContactAction;
}) {
  const labels = getDictionary();
  return (
    <>
      <main
        id="store-content"
        tabIndex={-1}
        className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]"
      >
        <div className="mx-auto max-w-3xl space-y-5">
          <Link href="/store" className={link}>
            {labels.store.backToStore}
          </Link>
          <h1 className="text-2xl font-bold">{labels.contact.title}</h1>
          <p>{labels.contact.description}</p>
          <div className="grid items-start gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <StoreContactForm submit={submit} translations={labels.contact} />
            <aside
              aria-labelledby="contact-help"
              className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-4"
            >
              <h2 id="contact-help" className="font-bold">
                راهنمای مشتریان
              </h2>
              <Link href="/store/account/orders" className={link}>
                {labels.orders.track}
              </Link>
              <Link href="/store/faq" className={link}>
                {labels.faq.title}
              </Link>
            </aside>
          </div>
        </div>
      </main>
      <Suspense>
        <StoreBrowseFooter />
      </Suspense>
    </>
  );
}
