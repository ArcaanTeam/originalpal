import { Suspense } from "react";
import type { CollectionPageParams } from "@/lib/presentation/http/panelCollectionQueries";
import AdminReviewsPage from "@/lib/presentation/ui/features/review/AdminReviewsPage";

export default function AdminReviewsRoute({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری دیدگاه‌ها</p>}>
      <AdminReviewsPage searchParams={searchParams} />
    </Suspense>
  );
}
