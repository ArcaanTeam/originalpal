import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminProductsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductsPage";

type Props = { params: Promise<{ id: string }> };

async function EditProduct({ params }: Props) {
  const { id } = await params;
  return <AdminProductsPage mode="edit" productId={id} />;
}

export default function EditProductPage(props: Props) {
  return (
    <Suspense
      fallback={<p role="status">{getDictionary().products.loading}</p>}
    >
      <EditProduct {...props} />
    </Suspense>
  );
}
