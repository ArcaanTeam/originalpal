import { Suspense, type ReactNode } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerAccountFrame from "@/lib/presentation/ui/features/customer/CustomerAccountFrame";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<LoadingIndicator label="در حال بارگذاری حساب کاربری" />}
    >
      <CustomerAccountFrame>{children}</CustomerAccountFrame>
    </Suspense>
  );
}
