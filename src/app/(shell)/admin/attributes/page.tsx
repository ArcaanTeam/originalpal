import { Suspense } from "react";
import AdminAttributesPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminAttributesPage";

export default function AttributesRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری ویژگی‌ها</p>}>
      <AdminAttributesPage />
    </Suspense>
  );
}
