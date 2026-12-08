import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import CustomerTicketsPage from "@/lib/presentation/ui/features/support/CustomerTicketsPage";
import { replyToTicket, submitTicket } from "./actions";

export const metadata: Metadata = {
  title: getDictionary().support.title,
  robots: { index: false, follow: false },
};

export default function CustomerTicketsRoute(
  props: Omit<ComponentProps<typeof CustomerTicketsPage>, "submit" | "reply">,
) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().support.loading} />}
    >
      <CustomerTicketsPage
        {...props}
        submit={submitTicket}
        reply={replyToTicket}
      />
    </Suspense>
  );
}
