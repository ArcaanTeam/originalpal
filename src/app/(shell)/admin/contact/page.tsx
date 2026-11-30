import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminContactPage from "@/lib/presentation/ui/features/content/AdminContactPage";

export default function AdminContactRoute(
  props: ComponentProps<typeof AdminContactPage>,
) {
  return (
    <Suspense fallback={<p role="status">{getDictionary().contact.loading}</p>}>
      <AdminContactPage {...props} />
    </Suspense>
  );
}
