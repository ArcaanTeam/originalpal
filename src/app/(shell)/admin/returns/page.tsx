import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminReturnsPage from "@/lib/presentation/ui/features/returns/AdminReturnsPage";

export default function AdminReturnsRoute(
  props: ComponentProps<typeof AdminReturnsPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().returns.loading}</p>}>
      <AdminReturnsPage {...props} />
    </Suspense>
  );
}
