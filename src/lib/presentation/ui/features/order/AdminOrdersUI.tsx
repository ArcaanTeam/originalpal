import Link from "next/link";

export interface AdminOrderView {
  href: string;
  number: string;
  status: string;
  total: string;
  date: string;
  expiry: string | null;
}

interface Props {
  returnsLabel: string;
  orders: AdminOrderView[];
  nextHref?: string;
  translations: Record<"title" | "empty" | "order" | "next" | "expiry", string>;
}

export default function AdminOrdersUI({
  returnsLabel,
  orders,
  nextHref,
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
      {orders.length ? (
        <ul className="divide-y rounded-xl border bg-card">
          {orders.map((order) => (
            <li
              key={order.href}
              className="grid gap-2 p-4 sm:grid-cols-[1fr_1fr_1fr]"
            >
              <Link
                href={order.href}
                className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
              >
                {t.order} {order.number}
              </Link>
              <div className="text-sm">
                <p>{order.status}</p>
                <p className="text-muted-foreground">{order.date}</p>
              </div>
              <div className="text-sm">
                <p className="font-semibold">{order.total}</p>
                {order.expiry && (
                  <p className="text-muted-foreground">
                    {t.expiry} · {order.expiry}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border bg-card p-5">{t.empty}</p>
      )}
      {nextHref && (
        <Link
          href={nextHref}
          className="inline-flex min-h-11 items-center font-semibold text-brand hover:underline"
        >
          {t.next}
        </Link>
      )}
    </main>
  );
}
