import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminFooterPage from "@/lib/presentation/ui/features/content/AdminFooterPage";
import { saveFooter } from "./actions";

export default function FooterRoute() {
  return (
    <Suspense
      fallback={<LoadingIndicator label="در حال بارگذاری فوتر فروشگاه" />}
    >
      <AdminFooterPage save={saveFooter} />
    </Suspense>
  );
}
