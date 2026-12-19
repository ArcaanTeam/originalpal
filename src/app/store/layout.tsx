import { Suspense, type ReactNode } from "react";
import StoreBrowseTabs from "@/lib/presentation/ui/features/commerce/StoreBrowseTabs";
import StoreHeader from "@/lib/presentation/ui/features/commerce/StoreHeader";
import StoreHomeOnly from "@/lib/presentation/ui/features/commerce/StoreHomeOnly";
import { FloatingCompareLink } from "@/lib/presentation/ui/features/compare/CompareLink";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <StoreHomeOnly>
          <div className="hidden bg-[#123b32] px-4 py-2 text-center text-[11px] font-medium text-white sm:block sm:text-xs">
            ارسال رایگان برای سفارش‌های بالای ۳ میلیون تومان{" "}
            <span className="mx-1 text-[#a6d8c4]">·</span> خرید مطمئن، تجربه‌ای
            متفاوت
          </div>
        </StoreHomeOnly>
      </Suspense>
      <Suspense fallback={null}>
        <StoreHeader />
      </Suspense>
      {children}
      <Suspense fallback={null}>
        <StoreBrowseTabs />
        <FloatingCompareLink />
      </Suspense>
    </>
  );
}
