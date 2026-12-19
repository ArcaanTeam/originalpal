import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminBannersPage from "@/lib/presentation/ui/features/content/AdminBannersPage";
import { deleteBanner, saveBanner } from "./actions";

export default function BannersRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری بنرها" />}>
      <AdminBannersPage save={saveBanner} remove={deleteBanner} />
    </Suspense>
  );
}
