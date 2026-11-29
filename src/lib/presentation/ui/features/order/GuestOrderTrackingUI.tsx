import Link from "next/link";
import type { ReactNode } from "react";

interface Props {
  returnActions?: ReactNode;
  payment?: ReactNode;
  paymentNotice?: string;
  number: string;
  status: string;
  payable: string;
  date: string;
  expiry: string | null;
  carrier: string | null;
  trackingCode: string | null;
  translations: Record<
    | "track"
    | "order"
    | "total"
    | "expiry"
    | "carrier"
    | "trackingCode"
    | "backToStore",
    string
  >;
}

export default function GuestOrderTrackingUI({
  returnActions,
  payment,
  paymentNotice,
  number,
  status,
  payable,
  date,
  expiry,
  carrier,
  trackingCode,
  translations: t,
}: Props) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {t.backToStore}
        </Link>
        <h1 className="text-2xl font-bold">{t.track}</h1>
        <section className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-5">
          <h2 className="font-bold">
            {t.order} {number}
          </h2>
          <p>
            {status} · {date}
          </p>
          <p>
            {t.total} · {payable}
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
          {payment}
        </section>
        {returnActions}
      </div>
    </main>
  );
}
