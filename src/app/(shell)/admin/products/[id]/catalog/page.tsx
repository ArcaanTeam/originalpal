import { Suspense } from "react";
import AdminProductCatalogPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductCatalogPage";
import { changeCatalogDetails } from "./actions";

export default function ProductCatalogRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری جزئیات محصول</p>}>
      <AdminProductCatalogPage params={params} change={changeCatalogDetails} />
    </Suspense>
  );
}
