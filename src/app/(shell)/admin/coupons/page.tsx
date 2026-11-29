import { Suspense } from "react";
import AdminCouponsPage from "@/lib/presentation/ui/features/pricing/AdminCouponsPage";
import { changeCoupon } from "./actions";

export default function AdminCouponsRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری کوپن‌ها</p>}>
      <AdminCouponsPage change={changeCoupon} />
    </Suspense>
  );
}
