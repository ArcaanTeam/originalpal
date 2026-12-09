import { redirect } from "next/navigation";
import { Suspense } from "react";

type Props = { params: Promise<{ id: string }> };

async function RedirectToSection({ params }: Props) {
  const { id } = await params;
  return redirect(
    `/admin/products/${encodeURIComponent(id)}/edit#catalog-details`,
  );
}

export default function LegacySectionRoute(props: Props) {
  return (
    <Suspense fallback={null}>
      <RedirectToSection {...props} />
    </Suspense>
  );
}
