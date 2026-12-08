import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductsPage";

type Props = { params: Promise<{ id: string }> };

async function EditProduct({ params }: Props) {
  const { id } = await params;
  return <AdminProductsPage mode="edit" productId={id} />;
}

export default function EditProductPage(props: Props) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().products.loading} />}
    >
      <EditProduct {...props} />
    </Suspense>
  );
}
