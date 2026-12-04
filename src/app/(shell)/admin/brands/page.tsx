import { Suspense } from "react";
import AdminBrandsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminBrandsPage";
import { changeCatalogBrand } from "./actions";

export default function BrandsRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری برندها</p>}>
      <AdminBrandsPage change={changeCatalogBrand} />
    </Suspense>
  );
}
