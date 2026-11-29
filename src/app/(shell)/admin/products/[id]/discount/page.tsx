import { Suspense } from "react";
import AdminProductDiscountPage from "@/lib/presentation/ui/features/pricing/AdminProductDiscountPage";
import { changeDiscount } from "./actions";

export default function ProductDiscountRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری تخفیف</p>}>
      <AdminProductDiscountPage params={params} change={changeDiscount} />
    </Suspense>
  );
}
