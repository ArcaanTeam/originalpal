import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerProfileEditPage from "@/lib/presentation/ui/features/customer/CustomerProfileEditPage";
import { changeCustomerProfile } from "./actions";

export const metadata: Metadata = {
  title: "ویرایش پروفایل",
  robots: { index: false, follow: false },
};

export default function CustomerProfileEditRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری پروفایل" />}>
      <CustomerProfileEditPage change={changeCustomerProfile} />
    </Suspense>
  );
}
