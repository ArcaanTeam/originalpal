import Link from "next/link";
import type { OrderStatus } from "@/lib/domain/order/order";

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function CustomerOrdersUI({
  orders,
  statuses,
  status,
  next,
  translations: t,
}: {
  orders: {
    id: string;
    href: string;
    label: string;
    status: string;
    date: string;
    total: string;
  }[];
  statuses: { value: OrderStatus; label: string }[];
  status?: OrderStatus;
  next?: string;
  translations: Record<
    "account" | "title" | "empty" | "filter" | "all" | "apply" | "next",
    string
  >;
}) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link href="/store/account/profile" className={link}>
          {t.account}
        </Link>
        <h1 className="text-2xl font-bold">{t.title}</h1>
        <form
          action="/store/account/orders"
          className="flex flex-wrap items-end gap-3"
        >
          <label className="grid gap-1 text-sm font-semibold">
            {t.filter}
            <select
              name="status"
              defaultValue={status ?? ""}
              className="min-h-11 rounded-xl border border-[#dce9e1] bg-white px-3"
            >
              <option value="">{t.all}</option>
              {statuses.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-[#087e68] px-4 text-sm font-semibold text-white"
          >
            {t.apply}
          </button>
        </form>
        {orders.length ? (
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={order.href}
                  className="block space-y-2 rounded-xl border border-[#eeece7] bg-white p-4 hover:border-[#087e68]"
                >
                  <p className="font-semibold">{order.label}</p>
                  <p>
                    {order.status} · {order.date}
                  </p>
                  <p>{order.total}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>{t.empty}</p>
        )}
        {next && (
          <Link href={next} className={link}>
            {t.next}
          </Link>
        )}
      </div>
    </main>
  );
}
