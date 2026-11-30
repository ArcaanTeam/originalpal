import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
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
    <Suspense fallback={<p role="status">{getDictionary().support.loading}</p>}>
      <CustomerTicketsPage
        {...props}
        submit={submitTicket}
        reply={replyToTicket}
      />
    </Suspense>
  );
}
