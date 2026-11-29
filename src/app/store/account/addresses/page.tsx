import type { Metadata } from "next";
import { Suspense } from "react";
import CustomerAddressesPage from "@/lib/presentation/ui/features/customer/CustomerAddressesPage";
import { changeAddress } from "./actions";

export const metadata: Metadata = {
  title: "نشانی‌های من",
  robots: { index: false, follow: false },
};

export default function CustomerAddressesRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری نشانی‌ها</p>}>
      <CustomerAddressesPage save={changeAddress} />
    </Suspense>
  );
}
