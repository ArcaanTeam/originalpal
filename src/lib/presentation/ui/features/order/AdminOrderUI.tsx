import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { AdminOrderView } from "./AdminOrdersUI";

interface Props {
  documents?: ReactNode;
  order: AdminOrderView;
  orderId: string;
  staffActions?: ReactNode;
  shipping: string;
  address: string;
  contact: string;
  itemsSubtotal: string;
  fulfillmentForm?: ReactNode;
  fulfillment: {
    status: string;
    carrier: string | null;
    trackingCode: string | null;
    date: string;
  }[];
  receiptDelivery: {
    status: string;
    attempts: string;
    date: string | null;
  } | null;
  payments: {
    provider: string;
    reference: string;
    outcome: string;
    amount: string;
    date: string;
  }[];
  lines: {
    id: string;
    name: string;
    amount: string;
    quantity: string;
    option?: string | null;
    imageUrl?: string | null;
    sku?: string;
    productId?: string;
  }[];
  translations: Record<
    | "back"
    | "order"
    | "expiry"
    | "shipping"
    | "address"
    | "items"
    | "subtotal"
    | "total"
    | "payments"
    | "receiptDelivery"
    | "receiptAttempts"
    | "fulfillmentHistory",
    string
  >;
}

export default function AdminOrderUI({
  documents,
  order,
  orderId,
  staffActions,
  shipping,
  address,
  contact,
  itemsSubtotal,
  fulfillmentForm,
  fulfillment,
  payments,
  receiptDelivery,
  lines,
  translations: t,
}: Props) {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-5">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
      >
        {t.back}
      </Link>
      <h1 className="text-2xl font-bold">
        {t.order} {order.number}
      </h1>
      {documents}
      <section className="space-y-2 rounded-xl border bg-card p-4">
        <p className="font-semibold">
          {order.status} · {order.date}
        </p>
        {order.expiry && (
          <p>
            {t.expiry} · {order.expiry}
          </p>
        )}
        <p>
          {t.shipping} · {shipping}
        </p>
        <h2 className="font-semibold">{t.address}</h2>
        <p>{address}</p>
        <p>
          <bdi>{contact}</bdi>
        </p>
      </section>
      <section className="space-y-3 rounded-xl border bg-card p-4">
        <h2 className="font-semibold">{t.items}</h2>
        <p>
          شناسهٔ سفارش <bdi>{orderId}</bdi>
        </p>
        <ul className="divide-y">
          {lines.map((line) => (
            <li
              key={line.id}
              className="flex flex-wrap justify-between gap-2 py-2"
            >
              {line.imageUrl && (
                <Image
                  src={line.imageUrl}
                  alt={line.name}
                  width={64}
                  height={64}
                  unoptimized
                  className="size-16 rounded-lg object-contain"
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <p className="font-semibold">{line.name}</p>
                <p>
                  گزینهٔ انتخاب‌شده (رنگ / سایز) <bdi>{line.option || "—"}</bdi>
                </p>
                <p>
                  شناسهٔ محصول{" "}
                  <bdi className="break-all">{line.productId ?? "—"}</bdi>
                </p>
                <p>
                  شناسهٔ تنوع <bdi className="break-all">{line.id}</bdi>
                </p>
                {line.sku && (
                  <p>
                    کد کالا <bdi>{line.sku}</bdi>
                  </p>
                )}
                <p>
                  تعداد {line.quantity} · بهای واحد {line.amount}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p>
          {t.subtotal} · {itemsSubtotal}
        </p>
        <p className="font-bold">
          {t.total} · {order.total}
        </p>
      </section>
      {fulfillmentForm}
      {staffActions}
      {fulfillment.length > 0 && (
        <section className="space-y-3 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">{t.fulfillmentHistory}</h2>
          <ul className="divide-y">
            {fulfillment.map((event) => (
              <li key={event.status} className="space-y-1 py-2 text-sm">
                <p>
                  {event.status} · {event.date}
                </p>
                {event.trackingCode && (
                  <p>
                    {event.carrier} · <bdi dir="ltr">{event.trackingCode}</bdi>
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
      {receiptDelivery && (
        <section className="space-y-2 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">{t.receiptDelivery}</h2>
          <p>
            {receiptDelivery.status}
            {receiptDelivery.date && ` · ${receiptDelivery.date}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {t.receiptAttempts} · {receiptDelivery.attempts}
          </p>
        </section>
      )}
      {payments.length > 0 && (
        <section className="space-y-3 rounded-xl border bg-card p-4">
          <h2 className="font-semibold">{t.payments}</h2>
          <ul className="divide-y">
            {payments.map((payment) => (
              <li
                key={JSON.stringify([payment.provider, payment.reference])}
                className="space-y-1 py-2 text-sm"
              >
                <p className="font-semibold">
                  {payment.outcome} · {payment.amount}
                </p>
                <p>
                  <bdi dir="ltr">
                    {payment.provider} / {payment.reference}
                  </bdi>
                </p>
                <p className="text-muted-foreground">{payment.date}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
