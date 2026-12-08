import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductCatalogPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductCatalogPage";
import { changeCatalogDetails } from "./actions";

export default function ProductCatalogRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={<LoadingIndicator label="در حال بارگذاری جزئیات محصول" />}
    >
      <AdminProductCatalogPage params={params} change={changeCatalogDetails} />
    </Suspense>
  );
}
