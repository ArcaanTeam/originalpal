import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { AdminReturnDetailPage } from "@/lib/presentation/ui/features/returns/AdminReturnsPage";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminReturnDetailRoute(
  props: ComponentProps<typeof AdminReturnDetailPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().returns.loading}</p>}>
      <AdminReturnDetailPage {...props} />
    </Suspense>
  );
}
