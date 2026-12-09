import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, CircleAlert } from "lucide-react";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";

interface Props {
  heading?: string;
  outcome?: "success" | "failed";
  progress?: ReactNode;
  paymentDetails?: ReactNode;
  backLink?: { href: string; label: string };
  orderAction?: ReactNode;
  returnActions?: ReactNode;
  payment?: ReactNode;
  paymentNotice?: string;
  number: string;
  status: string;
  payable: string;
  subtotal: string;
  timeline: readonly {
    status: string;
    label: string;
    date: string;
    dateTime: string;
  }[];
  delivery?: ShippingAddressSnapshot;
  deliveryLabels: Record<"recipient" | "mobile" | "postalCode", string>;
  discount: string | null;
  shipping: { label: string; price: string };
  lines: readonly {
    variantId: string;
    name: string;
    quantity: string;
    unitPrice: string;
    lineTotal: string;
  }[];
  date: string;
  expiry: string | null;
  carrier: string | null;
  trackingCode: string | null;
  translations: Record<
    | "track"
    | "order"
    | "total"
    | "items"
    | "subtotal"
    | "discount"
    | "shipping"
    | "fulfillmentHistory"
    | "address"
    | "quantity"
    | "unitPrice"
    | "lineTotal"
    | "expiry"
    | "carrier"
    | "trackingCode"
    | "backToStore",
    string
  >;
}

export default function GuestOrderTrackingUI({
  heading,
  outcome,
  progress,
  paymentDetails,
  backLink,
  orderAction,
  returnActions,
  payment,
  paymentNotice,
  number,
  status,
  payable,
  subtotal,
  timeline,
  delivery,
  deliveryLabels,
  discount,
  shipping,
  lines,
  date,
  expiry,
  carrier,
  trackingCode,
  translations: t,
}: Props) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630] print:min-h-0 print:bg-white print:p-0 print:text-black">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href={backLink?.href ?? "/store"}
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline print:hidden"
        >
          {backLink?.label ?? t.backToStore}
        </Link>
        {progress}
        {outcome ? (
          <div
            className={
              outcome === "success"
                ? "flex items-center gap-3 rounded-xl bg-[#e7f4ed] p-4 text-[#145b4e]"
                : "flex items-center gap-3 rounded-xl bg-[#fff1ef] p-4 text-[#8d3931]"
            }
          >
            {outcome === "success" ? (
              <CheckCircle2 size={26} aria-hidden="true" />
            ) : (
              <CircleAlert size={26} aria-hidden="true" />
            )}
            <h1 className="text-2xl font-bold">{heading}</h1>
          </div>
        ) : (
          <h1 className="text-2xl font-bold">{heading ?? t.track}</h1>
        )}
        <section className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-5">
          <h2 className="font-bold">
            {t.order} {number}
          </h2>
          <p>
            {status} · {date}
          </p>
          {expiry && (
            <p>
              {t.expiry} · {expiry}
            </p>
          )}
          {carrier && trackingCode && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t pt-3">
              <dt>{t.carrier}</dt>
              <dd>{carrier}</dd>
              <dt>{t.trackingCode}</dt>
              <dd>
                <bdi dir="ltr">{trackingCode}</bdi>
              </dd>
            </dl>
          )}
          {paymentNotice && <p role="status">{paymentNotice}</p>}
          {orderAction}
        </section>
        {paymentDetails}
        {timeline.length > 0 && (
          <section
            className="space-y-4 rounded-xl border border-[#eeece7] bg-white p-5"
            aria-labelledby="order-fulfillment"
          >
            <h2 id="order-fulfillment" className="font-bold">
              {t.fulfillmentHistory}
            </h2>
            <ol className="ms-2 space-y-4 border-s border-emerald-200 ps-5">
              {timeline.map(({ status, label, date, dateTime }) => (
                <li
                  key={status}
                  className="relative flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -start-6 top-1.5 size-2 rounded-full bg-[#087e68]"
                  />
                  <span className="font-semibold">{label}</span>
                  <time dateTime={dateTime} className="text-muted-foreground">
                    {date}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section
          className="space-y-4 rounded-xl border border-[#eeece7] bg-white p-5"
          aria-labelledby="order-items"
        >
          <h2 id="order-items" className="font-bold">
            {t.items}
          </h2>
          <ul className="divide-y">
            {lines.map((line) => (
              <li
                key={line.variantId}
                className="space-y-2 py-3 print:break-inside-avoid"
              >
                <p className="font-semibold">{line.name}</p>
                <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 text-sm">
                  <dt>{t.quantity}</dt>
                  <dd>{line.quantity}</dd>
                  <dt>{t.unitPrice}</dt>
                  <dd>{line.unitPrice}</dd>
                  <dt>{t.lineTotal}</dt>
                  <dd>{line.lineTotal}</dd>
                </dl>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 border-t pt-3 text-sm">
            <dt>{t.subtotal}</dt>
            <dd>{subtotal}</dd>
            <dt>
              {t.shipping}{" "}
              <span className="text-muted-foreground">
                <span aria-hidden="true">(</span>
                {shipping.label}
                <span aria-hidden="true">)</span>
              </span>
            </dt>
            <dd>{shipping.price}</dd>
            {discount && (
              <>
                <dt>{t.discount}</dt>
                <dd>{discount}</dd>
              </>
            )}
            <dt className="font-bold">{t.total}</dt>
            <dd className="font-bold">{payable}</dd>
          </dl>
        </section>
        {delivery && (
          <section
            className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-5"
            aria-labelledby="order-delivery"
          >
            <h2 id="order-delivery" className="font-bold">
              {t.address}
            </h2>
            <address className="space-y-1 text-sm leading-7 not-italic">
              <p>
                {delivery.city === delivery.province
                  ? delivery.city
                  : `${delivery.city}، ${delivery.province}`}
              </p>
              <p className="break-words whitespace-pre-wrap">
                {delivery.addressLine}
              </p>
            </address>
            <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 border-t pt-3 text-sm">
              <dt>{deliveryLabels.recipient}</dt>
              <dd>{delivery.recipient}</dd>
              <dt>{deliveryLabels.mobile}</dt>
              <dd>
                <bdi dir="ltr">{delivery.mobile}</bdi>
              </dd>
              <dt>{deliveryLabels.postalCode}</dt>
              <dd>
                <bdi dir="ltr">{delivery.postalCode}</bdi>
              </dd>
            </dl>
          </section>
        )}
        {payment && (
          <section
            aria-label="تکمیل پرداخت"
            className="space-y-3 rounded-xl border border-[#a5c9b9] bg-[#f2f7f3] p-5 print:hidden"
          >
            <h2 className="font-bold">تکمیل پرداخت</h2>
            <p className="text-sm">
              مبلغ قابل پرداخت <strong>{payable}</strong>
            </p>
            {payment}
          </section>
        )}
        {returnActions}
      </div>
    </main>
  );
}
