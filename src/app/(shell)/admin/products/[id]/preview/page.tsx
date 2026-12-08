import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductPreviewPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductPreviewPage";

const labels = getDictionary().products;
export const metadata: Metadata = {
  title: labels.savedPreview,
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

export default function PreviewProductPage(props: Props) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <AdminProductPreviewPage {...props} />
    </Suspense>
  );
}
