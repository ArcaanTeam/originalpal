import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import GuestOrderTrackingPage from "@/lib/presentation/ui/features/order/GuestOrderTrackingPage";

const labels = getDictionary().orders;
export const metadata: Metadata = {
  title: labels.track,
  robots: { index: false, follow: false },
};

export default function GuestOrderRoute(
  props: Pick<
    ComponentProps<typeof GuestOrderTrackingPage>,
    "params" | "searchParams"
  >,
) {
  return (
    <Suspense fallback={<LoadingIndicator label={labels.loading} />}>
      <GuestOrderTrackingPage {...props} />
    </Suspense>
  );
}
