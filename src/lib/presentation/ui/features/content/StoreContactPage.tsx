import Link from "next/link";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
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
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/store" className={link}>
          {labels.store.backToStore}
        </Link>
        <h1 className="text-2xl font-bold">{labels.contact.title}</h1>
        <p>{labels.contact.description}</p>
        <StoreContactForm submit={submit} translations={labels.contact} />
        <Link href="/store/faq" className={link}>
          {labels.faq.title}
        </Link>
      </div>
    </main>
  );
}
