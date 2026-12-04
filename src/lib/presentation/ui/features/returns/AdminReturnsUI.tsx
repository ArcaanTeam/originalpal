import Link from "next/link";
import type { ReactNode } from "react";
import type { CollectionState } from "@/lib/application/collection/collection";
import { RoutedCollectionTable } from "@/lib/presentation/ui/components/ui/routed-collection-table";

interface AdminReturnView {
  id: string;
  orderId: string;
  orderNumber: string;
  productName: string;
  quantity: string;
  reason: string;
  description: string;
  status: string;
  statusKey?: string;
  walletRefund?: string;
  evidence?: ReactNode;
  staffNotes?: ReactNode;
  date: string;
  actions: ReactNode;
}

interface Props {
  items: AdminReturnView[];
  detail?: boolean;
  collection?: CollectionState;
  statuses?: Record<string, string>;
  translations: Record<
    | "staffTitle"
    | "staffEmpty"
    | "staffDetail"
    | "order"
    | "quantity"
    | "reason"
    | "walletCredit"
    | "previous"
    | "next",
    string
  >;
}

const link =
  "inline-flex min-h-11 items-center font-semibold text-brand hover:underline";

export default function AdminReturnsUI({
  items,
  collection,
  statuses,
  detail = false,
  translations: t,
}: Props) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5 p-4 md:p-8">
      {detail && (
        <Link href="/admin/returns" className={link}>
          {t.staffTitle}
        </Link>
      )}
      <h1 className="text-2xl font-bold">
        {detail ? t.staffDetail : t.staffTitle}
      </h1>
      {!detail ? (
        <RoutedCollectionTable
          state={collection}
          label={t.staffTitle}
          empty={t.staffEmpty}
          columns={[
            {
              key: "productName",
              label: "محصول",
              searchable: true,
              sortable: true,
            },
            {
              key: "orderNumber",
              label: t.order,
              searchable: true,
              sortable: true,
            },
            {
              key: "status",
              label: "وضعیت",
              options: Object.entries(statuses ?? {}).map(([value, label]) => ({
                value,
                label,
              })),
            },
            { key: "quantity", label: t.quantity, sortable: true },
            { key: "reason", label: t.reason, searchable: true },
            { key: "date", label: "تاریخ", sortable: true },
            { key: "actions", label: "عملیات" },
          ]}
          rows={items.map((item) => ({
            id: item.id,
            values: {
              productName: item.productName,
              orderNumber: item.orderNumber,
              status: item.statusKey ?? item.status,
              quantity: item.quantity,
              reason: item.reason,
              date: item.date,
            },
            cells: {
              status: item.status,
              orderNumber: (
                <Link href={`/admin/orders/${item.orderId}`} className={link}>
                  {t.order} {item.orderNumber}
                </Link>
              ),
              actions: (
                <div className="min-w-32">
                  <Link href={`/admin/returns/${item.id}`} className={link}>
                    {t.staffDetail}
                  </Link>
                  {item.actions}
                </div>
              ),
            },
          }))}
        />
      ) : (
        <ReturnDetails items={items} translations={t} />
      )}
    </main>
  );
}

function ReturnDetails({
  items,
  translations: t,
}: Pick<Props, "items" | "translations">) {
  return items.map((item) => (
    <article key={item.id} className="space-y-3 rounded-xl border bg-card p-4">
      <h2>{item.productName}</h2>
      <p>
        {item.status} · {item.date}
      </p>
      <p>
        {t.quantity} · {item.quantity}
      </p>
      <p>
        {t.reason} · {item.reason}
      </p>
      {item.walletRefund && (
        <p>
          {t.walletCredit} · {item.walletRefund}
        </p>
      )}
      <p className="wrap-anywhere whitespace-pre-wrap">{item.description}</p>
      {item.evidence}
      <Link href={`/admin/orders/${item.orderId}`} className={link}>
        {t.order} {item.orderNumber}
      </Link>
      {item.actions}
      {item.staffNotes}
    </article>
  ));
}
