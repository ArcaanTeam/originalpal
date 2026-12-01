import Link from "next/link";
import type { ReactNode } from "react";

export interface CustomerReturnView {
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
  createdAt: string;
}

export interface CustomerReturnsUIProps {
  items: CustomerReturnView[];
  eligibleOrders: { href: string; label: string }[];
  translations: Record<
    | "title"
    | "account"
    | "order"
    | "empty"
    | "quantity"
    | "reason"
    | "walletCredit"
    | "newRequest"
    | "noEligibleOrders"
    | "window",
    string
  >;
}

export default function CustomerReturnsUI({
  items,
  eligibleOrders,
  translations,
}: CustomerReturnsUIProps) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store/account/profile"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          {translations.account}
        </Link>
        <h1 className="text-2xl font-bold">{translations.title}</h1>
        <section
          aria-labelledby="new-return-title"
          className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-4"
        >
          <h2 id="new-return-title" className="font-bold">
            {translations.newRequest}
          </h2>
          <p className="text-sm text-[#56625d]">{translations.window}</p>
          {eligibleOrders.length ? (
            <ul className="flex flex-wrap gap-2">
              {eligibleOrders.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center rounded-lg border px-3 font-semibold text-[#087e68] hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>{translations.noEligibleOrders}</p>
          )}
        </section>
        {items.length === 0 ? (
          <p className="rounded-xl border border-[#eeece7] bg-white p-5">
            {translations.empty}
          </p>
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">{item.productName}</h2>
                  <span className="rounded-full bg-[#e8f3ec] px-3 py-1 text-sm font-medium text-[#173a30]">
                    {item.status}
                  </span>
                </div>
                <p className="text-sm text-[#56625d]">{item.createdAt}</p>
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                  <dt className="font-medium">{translations.quantity}</dt>
                  <dd>{item.quantity}</dd>
                  <dt className="font-medium">{translations.reason}</dt>
                  <dd className="wrap-break-word">{item.reason}</dd>
                  {item.walletRefund && (
                    <>
                      <dt className="font-medium">
                        {translations.walletCredit}
                      </dt>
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
                <Link
                  href={`/store/orders/${item.orderId}`}
                  className="inline-flex min-h-11 items-center font-semibold text-[#087e68] underline-offset-4 hover:underline"
                >
                  {translations.order} {item.orderNumber}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
