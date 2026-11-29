import type { Metadata } from "next";
import { Suspense } from "react";
import CustomerProfileEditPage from "@/lib/presentation/ui/features/customer/CustomerProfileEditPage";
import { changeCustomerProfile } from "./actions";

export const metadata: Metadata = {
  title: "ویرایش پروفایل",
  robots: { index: false, follow: false },
};

export default function CustomerProfileEditRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری پروفایل</p>}>
      <CustomerProfileEditPage change={changeCustomerProfile} />
    </Suspense>
  );
}
