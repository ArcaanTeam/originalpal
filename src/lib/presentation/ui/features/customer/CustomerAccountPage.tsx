import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isCustomerAuthEnabled } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerReturnTo } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CustomerAccountMenu from "./CustomerAccountMenu";
import CustomerAuth from "./CustomerAuth";

export default async function CustomerAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  await connection();
  const labels = getDictionary();
  const [customer, query] = await Promise.all([
    customerFromCookies(),
    searchParams,
  ]);
  const destination = customerReturnTo(query.returnTo);
  if (customer && destination) redirect(destination);

  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div
        className={
          customer
            ? "mx-auto max-w-3xl space-y-5"
            : "mx-auto max-w-md space-y-5 md:pt-12"
        }
      >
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
            <div className="lg:hidden">
              <CustomerAccountMenu variant="grid" />
            </div>
          )}
          {!customer && (
            <p className="text-sm leading-7 text-[#56625d]">
              برای ورود به حساب یا ساخت حساب، شماره همراه خود را وارد کنید.
            </p>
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
