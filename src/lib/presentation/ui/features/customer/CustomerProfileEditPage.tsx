import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { ComponentProps } from "react";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import CustomerProfileForm from "./CustomerProfileForm";

export default async function CustomerProfileEditPage({
  change,
}: {
  change: ComponentProps<typeof CustomerProfileForm>["change"];
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) redirect(customerSignInHref("/store/account/profile/edit"));

  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-md space-y-5">
        <Link
          href="/store/account/profile"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          بازگشت به حساب کاربری
        </Link>
        <section className="space-y-4 rounded-xl border border-[#eeece7] bg-white p-5">
          <h1 className="text-2xl font-bold">ویرایش پروفایل</h1>
          <p>
            شماره همراه تأییدشده · <bdi dir="ltr">{customer.mobile}</bdi>
          </p>
          <CustomerProfileForm
            change={change}
            name={customer.displayName ?? ""}
          />
        </section>
      </div>
    </main>
  );
}
