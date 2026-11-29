import Link from "next/link";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

export default function StoreNotFoundPage() {
  const { notFoundTitle, notFoundDescription, backToStore } =
    getDictionary().store;

  return (
    <main className="grid min-h-svh place-items-center bg-background p-6">
      <div className="max-w-lg space-y-4 rounded-2xl border bg-card p-6 text-center md:p-10">
        <h1 className="text-2xl font-bold">{notFoundTitle}</h1>
        <p className="text-muted-foreground">{notFoundDescription}</p>
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-brand underline underline-offset-4"
        >
          {backToStore}
        </Link>
      </div>
    </main>
  );
}
