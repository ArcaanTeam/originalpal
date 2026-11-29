"use client";

import useZarinpalPayment from "@/lib/presentation/data/feature/payment/useZarinpalPayment";
import PaymentActionUI, { type PaymentActionUIProps } from "./PaymentActionUI";

export default function ZarinpalPayment({
  orderId,
  translations,
}: {
  orderId: string;
  translations: PaymentActionUIProps["translations"];
}) {
  const { pay, pending, failed } = useZarinpalPayment(orderId, (url) =>
    window.location.assign(url),
  );
  return (
    <PaymentActionUI
      onPay={pay}
      pending={pending}
      failed={failed}
      translations={translations}
    />
  );
}
