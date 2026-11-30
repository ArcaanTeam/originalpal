import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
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
    <Suspense fallback={<p role="status">{labels.loading}</p>}>
      <GuestOrderTrackingPage {...props} />
    </Suspense>
  );
}
