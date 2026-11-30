import Link from "next/link";
import type { ReactNode } from "react";

interface AdminReturnView {
  id: string;
  orderId: string;
  orderNumber: string;
  productName: string;
  quantity: string;
  reason: string;
  description: string;
  status: string;
  walletRefund?: string;
  evidence?: ReactNode;
  staffNotes?: ReactNode;
  date: string;
  actions: ReactNode;
}

interface Props {
  items: AdminReturnView[];
  detail?: boolean;
  previousHref?: string;
  nextHref?: string;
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
  detail = false,
  previousHref,
  nextHref,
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
      {items.length ? (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="space-y-2 rounded-xl border bg-card p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{item.productName}</h2>
                <span className="rounded-full border px-3 py-1 text-sm">
                  {item.status}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{item.date}</p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="font-medium">{t.quantity}</dt>
                <dd>{item.quantity}</dd>
                <dt className="font-medium">{t.reason}</dt>
                <dd className="wrap-break-word">{item.reason}</dd>
                {item.walletRefund && (
                  <>
                    <dt className="font-medium">{t.walletCredit}</dt>
                    <dd>{item.walletRefund}</dd>
                  </>
                )}
              </dl>
              {item.evidence}
              {item.description && (
                <p className="text-sm wrap-break-word whitespace-pre-wrap">
                  {item.description}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/admin/orders/${item.orderId}`} className={link}>
                  {t.order} {item.orderNumber}
                </Link>
                {!detail && (
                  <Link href={`/admin/returns/${item.id}`} className={link}>
                    {t.staffDetail}
                  </Link>
                )}
                {item.actions}
              </div>
              {item.staffNotes}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card p-5">{t.staffEmpty}</p>
      )}
      <div className="flex gap-4">
        {previousHref && (
          <Link href={previousHref} className={link}>
            {t.previous}
          </Link>
        )}
        {nextHref && (
          <Link href={nextHref} className={link}>
            {t.next}
          </Link>
        )}
      </div>
    </main>
  );
}
