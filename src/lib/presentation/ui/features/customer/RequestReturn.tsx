"use client";

import { useRouter } from "next/navigation";
import useRequestReturn from "@/lib/presentation/data/feature/customer/useRequestReturn";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import RequestReturnUI from "./RequestReturnUI";

export default function RequestReturn({
  orderId,
  variantId,
  productName,
  available,
}: {
  orderId: string;
  variantId: string;
  productName: string;
  available: number;
}) {
  const router = useRouter();
  const labels = getDictionary().returns;
  const mutation = useRequestReturn(() =>
    router.replace("/store/account/returns"),
  );

  return (
    <RequestReturnUI
      productName={productName}
      available={available}
      busy={mutation.isPending || mutation.isSuccess}
      error={
        mutation.error?.message === "window_closed"
          ? labels.windowClosed
          : mutation.isError
            ? labels.submitError
            : undefined
      }
      onSubmitRequest={(values) =>
        mutation.mutate({ orderId, variantId, ...values })
      }
      translations={labels}
    />
  );
}
