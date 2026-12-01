import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { listCustomerAddresses } from "@/lib/infrastructure/persistence/customer/drizzleCustomerAddresses";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import SavedAddressForm from "./SavedAddressForm";

export default async function CustomerAddressesPage({
  save,
}: {
  save(previous: string, form: FormData): Promise<string>;
}) {
  await connection();
  const customer = await customerFromCookies();
  if (!customer) redirect(customerSignInHref("/store/account/addresses"));
  const addresses = await listCustomerAddresses(customer.id);
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store/account/profile"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68]"
        >
          حساب کاربری
        </Link>
        <h1 className="text-2xl font-bold">نشانی‌های من</h1>
        {addresses.length === 0 && (
          <p className="rounded-xl border border-[#eeece7] bg-white p-4">
            هنوز نشانی ذخیره نکرده‌اید.
          </p>
        )}
        {addresses.map((entry) => (
          <details
            key={entry.id}
            className="space-y-3 rounded-xl border border-[#eeece7] bg-white p-4"
          >
            <summary className="cursor-pointer font-semibold">
              {entry.label} · {entry.address.city}
              {entry.isDefault && " · پیش‌فرض"}
            </summary>
            <p className="text-sm">{entry.address.addressLine}</p>
            <SavedAddressForm save={save} entry={entry} />
          </details>
        ))}
        <h2 className="font-semibold">افزودن نشانی</h2>
        <SavedAddressForm save={save} />
      </div>
    </main>
  );
}
