import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerAddressesPage from "@/lib/presentation/ui/features/customer/CustomerAddressesPage";
import { changeAddress } from "./actions";

export const metadata: Metadata = {
  title: "نشانی‌های من",
  robots: { index: false, follow: false },
};

export default function CustomerAddressesRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری نشانی‌ها" />}>
      <CustomerAddressesPage save={changeAddress} />
    </Suspense>
  );
}
