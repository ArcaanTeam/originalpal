"use client";

import { useRouter } from "next/navigation";
import useDemoPayment from "@/lib/presentation/data/feature/payment/useDemoPayment";
import PaymentActionUI, { type PaymentActionUIProps } from "./PaymentActionUI";

export default function DemoPayment({
  orderId,
  translations,
}: {
  orderId: string;
  translations: PaymentActionUIProps["translations"];
}) {
  const router = useRouter();
  const { pay, pending, failed, paid } = useDemoPayment(orderId, () =>
    router.refresh(),
  );
  if (paid) return <p role="status">{translations.pending}</p>;
  return (
    <PaymentActionUI
      onPay={pay}
      pending={pending}
      failed={failed}
      translations={translations}
    />
  );
}
