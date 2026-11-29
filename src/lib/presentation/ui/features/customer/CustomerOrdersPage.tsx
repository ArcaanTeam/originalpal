import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { listCustomerOrders } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";

const labels = getDictionary();
const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ before?: string | string[] }>;
}) {
  await connection();
  const [jar, query] = await Promise.all([cookies(), searchParams]);
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  if (!customer) redirect("/store/account/profile");

  const before =
    typeof query.before === "string" && /^\d{1,10}$/.test(query.before)
      ? Number(query.before)
      : undefined;
  const rows = await listCustomerOrders(customer.id, before);
  const orders = rows.slice(0, 25);
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store/account/profile"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          {labels.customer.account}
        </Link>
        <h1 className="text-2xl font-bold">سفارش‌های من</h1>
        {orders.length ? (
          <ul className="space-y-3">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/store/orders/${order.id}`}
                  className="block space-y-2 rounded-xl border border-[#eeece7] bg-white p-4 hover:border-[#087e68]"
                >
                  <p className="font-semibold">
                    {labels.orders.order} {number.format(order.number)}
                  </p>
                  <p>
                    {labels.orders.status[order.status]} ·{" "}
                    {faDateTimeFormatter.format(order.createdAt)}
                  </p>
                  <p>
                    {number.format(BigInt(order.payableToman))}{" "}
                    {labels.store.toman}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p>هنوز سفارشی ثبت نکرده‌اید.</p>
        )}
        {rows.length > orders.length && (
          <Link
            href={`?before=${orders.at(-1)?.number}`}
            className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
          >
            سفارش‌های قدیمی‌تر
          </Link>
        )}
      </div>
    </main>
  );
}
