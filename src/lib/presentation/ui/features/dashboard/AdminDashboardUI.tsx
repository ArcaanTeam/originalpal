import Link from "next/link";

type DashboardOrder = {
  href: string;
  number: string;
  date: string;
  status: string;
  total: string;
};

const link =
  "inline-flex min-h-11 items-center font-semibold text-brand hover:underline";

export default function AdminDashboardUI({
  metrics,
  orders,
}: {
  metrics: { label: string; value: string }[];
  orders: DashboardOrder[];
}) {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">داشبورد</h1>
        <div className="flex flex-wrap gap-4">
          <Link href="/admin/products/new" className={link}>
            افزودن محصول
          </Link>
          <Link href="/admin/support/tickets" className={link}>
            درخواست‌های پشتیبانی
          </Link>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(({ label, value }) => (
          <div className="rounded-xl border bg-card p-4" key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-2 text-lg font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <section
        className="overflow-hidden rounded-xl border bg-card"
        aria-labelledby="latest-orders"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <h2 id="latest-orders" className="font-bold">
            سفارش‌های اخیر
          </h2>
          <Link href="/admin/orders" className={link}>
            همه سفارش‌ها
          </Link>
        </div>
        {orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm whitespace-nowrap">
              <thead className="bg-muted/50">
                <tr>
                  {["شماره سفارش", "تاریخ", "وضعیت", "مبلغ سفارش"].map(
                    (label) => (
                      <th
                        className="px-4 py-3 text-start"
                        key={label}
                        scope="col"
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr className="border-t" key={order.href}>
                    <th scope="row" className="px-4 text-start">
                      <Link href={order.href} className={link}>
                        {order.number}
                      </Link>
                    </th>
                    <td className="px-4">{order.date}</td>
                    <td className="px-4">{order.status}</td>
                    <td className="px-4 tabular-nums">{order.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="border-t p-4 text-sm text-muted-foreground">
            هنوز سفارشی ثبت نشده است.
          </p>
        )}
      </section>
    </main>
  );
}
