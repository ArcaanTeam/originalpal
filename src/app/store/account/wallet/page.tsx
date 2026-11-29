import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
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
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <CustomerWalletPage {...props} />
    </Suspense>
  );
}
