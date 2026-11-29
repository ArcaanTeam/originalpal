import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CustomerReturnsPage from "@/lib/presentation/ui/features/customer/CustomerReturnsPage";

const labels = getDictionary().returns;

export const metadata: Metadata = {
  title: labels.title,
  robots: { index: false, follow: false },
};

export default function CustomerReturnsRoute() {
  return (
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <CustomerReturnsPage />
    </Suspense>
  );
}
