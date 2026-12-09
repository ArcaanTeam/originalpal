import Link from "next/link";
import { checkoutHref } from "@/lib/presentation/http/payment/checkoutDestination";

export default function PendingCheckoutOrdersUI({
  orders,
  translations: t,
}: {
  orders: { id: string; label: string; expires: string; expiresAt: string }[];
  translations: Record<"title" | "payment" | "order", string>;
}) {
  if (!orders.length) return null;
  return (
    <section
      aria-labelledby="pending-checkout-title"
      className="mx-auto w-full max-w-4xl px-4 pt-5"
    >
      <div className="space-y-3 rounded-xl border border-[#dce9e1] bg-[#f2f7f3] p-4 text-[#263630]">
        <h2 id="pending-checkout-title" className="font-bold">
          {t.title}
        </h2>
        <ul className="divide-y divide-[#dce9e1]">
          {orders.map(({ id, label, expires, expiresAt }) => (
            <li
              key={id}
              className="flex flex-wrap items-center justify-between gap-x-4 py-2"
            >
              <div className="grid gap-1">
                <p className="text-sm font-semibold">
                  {t.order} {label}
                </p>
                <time
                  dateTime={expiresAt}
                  className="text-sm text-muted-foreground"
                >
                  {expires}
                </time>
              </div>
              <Link
                href={checkoutHref(id, "payment")}
                aria-label={`${t.payment} ${t.order} ${label}`}
                className="inline-flex min-h-11 items-center rounded-xl bg-[#087e68] px-4 font-semibold text-white hover:bg-[#076957]"
              >
                {t.payment}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
