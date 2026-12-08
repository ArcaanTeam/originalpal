import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductSeoPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductSeoPage";
import { changeProductSeo } from "./actions";

export default function ProductSeoRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<LoadingIndicator label="در حال بارگذاری تنظیمات جست‌وجو" />}
    >
      <AdminProductSeoPage params={params} change={changeProductSeo} />
    </Suspense>
  );
}
