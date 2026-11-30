import type { Metadata } from "next";
import { Suspense } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import GuestOrderTrackingPage from "@/lib/presentation/ui/features/order/GuestOrderTrackingPage";

const labels = getDictionary().orders;
export const metadata: Metadata = {
  title: labels.receiptTitle,
  robots: { index: false, follow: false },
};

export default function OrderReceiptRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <GuestOrderTrackingPage
        params={params}
        searchParams={Promise.resolve({})}
        receiptMode
      />
    </Suspense>
  );
}
