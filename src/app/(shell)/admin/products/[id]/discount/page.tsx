import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductDiscountPage from "@/lib/presentation/ui/features/pricing/AdminProductDiscountPage";
import { changeDiscount } from "./actions";

export default function ProductDiscountRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری تخفیف" />}>
      <AdminProductDiscountPage params={params} change={changeDiscount} />
    </Suspense>
  );
}
