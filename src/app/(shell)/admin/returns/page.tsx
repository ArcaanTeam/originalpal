import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminReturnsPage from "@/lib/presentation/ui/features/returns/AdminReturnsPage";

export default function AdminReturnsRoute(
  props: ComponentProps<typeof AdminReturnsPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().returns.loading} />}
    >
      <AdminReturnsPage {...props} />
    </Suspense>
  );
}
