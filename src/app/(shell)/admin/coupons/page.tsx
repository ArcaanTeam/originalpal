import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminCouponsPage from "@/lib/presentation/ui/features/pricing/AdminCouponsPage";
import { changeCoupon } from "./actions";

export default function AdminCouponsRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری کوپن‌ها" />}>
      <AdminCouponsPage change={changeCoupon} />
    </Suspense>
  );
}
