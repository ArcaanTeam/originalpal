import { useMutation } from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export interface DeliveryQuoteDto {
  itemsTotalToman: string;
  methods: {
    method: string;
    label: string;
    priceToman: string;
    payableToman: string;
    discountToman?: string;
    etaDays: number;
  }[];
}

export default function useDeliveryQuote() {
  return useMutation({
    mutationFn: (destination: {
      province: string;
      city: string;
      couponCode?: string;
    }) =>
      requestJson<DeliveryQuoteDto>(
        "/api/store/checkout/shipping",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(destination),
        },
        { toastOnError: false },
      ),
  });
}
