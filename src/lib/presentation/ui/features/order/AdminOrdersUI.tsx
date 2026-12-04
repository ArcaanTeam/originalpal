import Link from "next/link";
import type { CollectionState } from "@/lib/application/collection/collection";
import { RoutedCollectionTable } from "@/lib/presentation/ui/components/ui/routed-collection-table";

export interface AdminOrderView {
  href: string;
  number: string;
  status: string;
  statusKey: string;
  total: string;
  date: string;
  expiry: string | null;
}

interface Props {
  returnsLabel: string;
  orders: AdminOrderView[];
  collection: CollectionState;
  statuses: Record<string, string>;
  translations: Record<"title" | "empty" | "order" | "next" | "expiry", string>;
}

export default function AdminOrdersUI({
  returnsLabel,
  orders,
  collection,
  statuses,
  translations: t,
}: Props) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <Link
          href="/admin/returns"
          className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
        >
          {returnsLabel}
        </Link>
      </div>
      <RoutedCollectionTable
        state={collection}
        label={t.title}
        empty={t.empty}
        columns={[
          { key: "number", label: t.order, searchable: true, sortable: true },
          {
            key: "status",
            label: "وضعیت",
            searchable: true,
            sortable: true,
            options: Object.entries(statuses).map(([value, label]) => ({
              value,
              label,
            })),
          },
          { key: "date", label: "تاریخ", sortable: true },
          { key: "total", label: "مبلغ کل", sortable: true },
          { key: "expiry", label: t.expiry },
        ]}
        rows={orders.map((order) => ({
          id: order.href,
          values: {
            number: order.number,
            status: order.statusKey,
            date: order.date,
            total: order.total,
            expiry: order.expiry,
          },
          cells: {
            status: order.status,
            number: (
              <Link
                href={order.href}
                className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap text-brand hover:underline"
              >
                {t.order} {order.number}
              </Link>
            ),
          },
        }))}
      />
    </main>
  );
}
