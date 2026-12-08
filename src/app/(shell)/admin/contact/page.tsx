import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminContactPage from "@/lib/presentation/ui/features/content/AdminContactPage";

export default function AdminContactRoute(
  props: ComponentProps<typeof AdminContactPage>,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().contact.loading} />}
    >
      <AdminContactPage {...props} />
    </Suspense>
  );
}
