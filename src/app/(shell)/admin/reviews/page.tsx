import { Suspense } from "react";
import type { CollectionPageParams } from "@/lib/presentation/http/panelCollectionQueries";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminReviewsPage from "@/lib/presentation/ui/features/review/AdminReviewsPage";

export default function AdminReviewsRoute({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری دیدگاه‌ها" />}>
      <AdminReviewsPage searchParams={searchParams} />
    </Suspense>
  );
}
