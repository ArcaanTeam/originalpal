import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import { AdminReturnDetailPage } from "@/lib/presentation/ui/features/returns/AdminReturnsPage";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminReturnDetailRoute(
  props: ComponentProps<typeof AdminReturnDetailPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().returns.loading} />}
    >
      <AdminReturnDetailPage {...props} />
    </Suspense>
  );
}
