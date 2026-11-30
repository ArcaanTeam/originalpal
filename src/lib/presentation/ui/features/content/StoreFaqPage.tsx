import { connection } from "next/server";
import { readPublishedFaq } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreFaqUI from "./StoreFaqUI";

export default async function StoreFaqPage() {
  await connection();
  const labels = getDictionary();
  return (
    <StoreFaqUI
      items={await readPublishedFaq()}
      translations={{ ...labels.faq, back: labels.store.backToStore }}
    />
  );
}
