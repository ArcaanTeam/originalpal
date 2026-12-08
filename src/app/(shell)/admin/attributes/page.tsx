import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminAttributesPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminAttributesPage";

export default function AttributesRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری ویژگی‌ها" />}>
      <AdminAttributesPage />
    </Suspense>
  );
}
