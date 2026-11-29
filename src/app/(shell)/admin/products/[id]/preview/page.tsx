import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminProductsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductsPage";

const labels = getDictionary().products;
export const metadata: Metadata = {
  title: labels.savedPreview,
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ id: string }> };

async function PreviewProduct({ params }: Props) {
  const { id } = await params;
  return <AdminProductsPage mode="preview" productId={id} />;
}

export default function PreviewProductPage(props: Props) {
  return (
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <PreviewProduct {...props} />
    </Suspense>
  );
}
