import type { CollectionState } from "@/lib/application/collection/collection";
import { RoutedCollectionTable } from "@/lib/presentation/ui/components/ui/routed-collection-table";

interface ContactView {
  id: string;
  subject: string;
  name: string;
  email: string;
  message: string;
  date: string;
}

export default function AdminContactUI({
  messages,
  collection,
  translations: t,
}: {
  messages: ContactView[];
  collection: CollectionState;
  translations: Record<"adminTitle" | "empty" | "previous" | "next", string>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-5 p-4 md:p-8">
      <h1 className="text-2xl font-bold">{t.adminTitle}</h1>
      <RoutedCollectionTable
        state={collection}
        label={t.adminTitle}
        empty={t.empty}
        columns={[
          { key: "subject", label: "موضوع", searchable: true, sortable: true },
          { key: "name", label: "فرستنده", searchable: true, sortable: true },
          { key: "email", label: "ایمیل", searchable: true },
          { key: "date", label: "تاریخ", sortable: true },
          { key: "message", label: "پیام", searchable: true },
        ]}
        rows={messages.map((message) => ({
          id: message.id,
          values: { ...message },
          cells: {
            email: <bdi>{message.email}</bdi>,
            message: (
              <details className="min-w-32">
                <summary className="cursor-pointer">خواندن پیام</summary>
                <p className="wrap-anywhere whitespace-pre-wrap">
                  {message.message}
                </p>
              </details>
            ),
          },
        }))}
      />
    </main>
  );
}
