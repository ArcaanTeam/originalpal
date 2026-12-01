import { Suspense, type ReactNode } from "react";
import CustomerAccountFrame from "@/lib/presentation/ui/features/customer/CustomerAccountFrame";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری حساب کاربری</p>}>
      <CustomerAccountFrame>{children}</CustomerAccountFrame>
    </Suspense>
  );
}
