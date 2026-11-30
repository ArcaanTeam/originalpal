import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  isCustomerAuthEnabled,
  readCustomerSession,
} from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { customerReturnTo } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CustomerAuth from "./CustomerAuth";

export default async function CustomerAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  await connection();
  const labels = getDictionary();
  const [jar, query] = await Promise.all([cookies(), searchParams]);
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  const destination = customerReturnTo(query.returnTo);
  if (customer && destination) redirect(destination);

  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-md space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {labels.store.backToStore}
        </Link>
        <section className="space-y-4 rounded-xl border border-[#eeece7] bg-white p-5">
          <h1 className="text-2xl font-bold">
            {customer ? labels.customer.account : labels.customer.signIn}
          </h1>
          {customer?.displayName && (
            <p className="font-semibold">{customer.displayName}</p>
          )}
          {customer && (
            <Link
              href="/store/account/profile/edit"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              ویرایش پروفایل
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/orders"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              سفارش‌های من
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/addresses"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              نشانی‌های من
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/wishlist"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              علاقه‌مندی‌ها
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/returns"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              {labels.returns.title}
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/wallet"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              {labels.wallet.title}
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/messages"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              {labels.support.title}
            </Link>
          )}
          {customer && (
            <Link
              href="/store/account/reviews"
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
            >
              {labels.customerReviews.title}
            </Link>
          )}
          {isCustomerAuthEnabled() ? (
            <CustomerAuth
              key={customer?.id ?? "guest"}
              mobile={customer?.mobile}
              labels={labels.customer}
            />
          ) : (
            <p>{labels.customer.unavailable}</p>
          )}
        </section>
      </div>
    </main>
  );
}
