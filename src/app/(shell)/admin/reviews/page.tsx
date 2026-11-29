import { Suspense } from "react";
import AdminReviewsPage from "@/lib/presentation/ui/features/review/AdminReviewsPage";

export default function AdminReviewsRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری دیدگاه‌ها</p>}>
      <AdminReviewsPage />
    </Suspense>
  );
}
