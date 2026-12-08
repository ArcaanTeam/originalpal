import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminBrandsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminBrandsPage";
import { changeCatalogBrand } from "./actions";

export default function BrandsRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری برندها" />}>
      <AdminBrandsPage change={changeCatalogBrand} />
    </Suspense>
  );
}
