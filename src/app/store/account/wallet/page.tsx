import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerWalletPage from "@/lib/presentation/ui/features/customer/CustomerWalletPage";

const labels = getDictionary().wallet;

export const metadata: Metadata = {
  title: labels.title,
  robots: { index: false, follow: false },
};

export default function CustomerWalletRoute(
  props: ComponentProps<typeof CustomerWalletPage>,
) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <CustomerWalletPage {...props} />
    </Suspense>
  );
}
