import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminCategoryEditPage from "@/lib/presentation/ui/features/category/AdminCategoryEditPage";

type Props = { params: Promise<{ id: string }> };

async function Content({ params }: Props) {
  const { id } = await params;
  return <AdminCategoryEditPage id={id} />;
}

export default function AdminCategoryEditRoute(props: Props) {
  return (
    <Suspense
      fallback={<p role="status">{getDictionary().category.loading}</p>}
    >
      <Content {...props} />
    </Suspense>
  );
}
