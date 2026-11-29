import { Suspense } from "react";
import AdminProductSeoPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductSeoPage";
import { changeProductSeo } from "./actions";

export default function ProductSeoRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری تنظیمات جست‌وجو</p>}>
      <AdminProductSeoPage params={params} change={changeProductSeo} />
    </Suspense>
  );
}
