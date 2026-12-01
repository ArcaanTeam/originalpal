import type { ReactNode } from "react";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import CustomerAccountMenu from "./CustomerAccountMenu";

export default async function CustomerAccountFrame({
  children,
}: {
  children: ReactNode;
}) {
  const customer = await customerFromCookies();
  if (!customer) return children;

  return (
    <div className="bg-[#fbfbf9]">
      <div className="mx-auto max-w-[1280px] lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-4 lg:px-7">
        <aside className="sticky top-32 mt-8 hidden space-y-3 self-start rounded-xl border border-[#eeece7] bg-white p-3 lg:block">
          <div className="space-y-1 border-b border-[#eeece7] px-3 pb-3">
            <p className="font-bold">{customer.displayName || "حساب کاربری"}</p>
            <p className="text-sm text-[#56625d]">
              <bdi dir="ltr">{customer.mobile}</bdi>
            </p>
          </div>
          <CustomerAccountMenu variant="sidebar" />
        </aside>
        {children}
      </div>
    </div>
  );
}
