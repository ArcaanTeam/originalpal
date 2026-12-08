import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminCategoryEditPage from "@/lib/presentation/ui/features/category/AdminCategoryEditPage";

type Props = { params: Promise<{ id: string }> };

async function Content({ params }: Props) {
  const { id } = await params;
  return <AdminCategoryEditPage id={id} />;
}

export default function AdminCategoryEditRoute(props: Props) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().category.loading} />}
    >
      <Content {...props} />
    </Suspense>
  );
}
