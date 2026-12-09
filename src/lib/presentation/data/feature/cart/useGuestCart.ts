import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export interface GuestCartDto {
  lines: {
    variantId: string;
    quantity: number;
    product: {
      name: string;
      slug: string;
      priceToman: number;
      id?: string;
      sku?: string;
      optionLabel?: string | null;
    } | null;
    status: "available" | "insufficient_stock" | "unavailable";
    lineTotalToman: string | null;
  }[];
  subtotalToman: string;
  itemCount: number;
}
type CartChange =
  | { action: "add"; variantId: string }
  | { action: "set"; variantId: string; quantity: number };
const endpoint = "/api/store/cart";
export const guestCartKey = ["store", "guest-cart"] as const;
const options = queryOptions({
  queryKey: guestCartKey,
  queryFn: ({ signal }) =>
    requestJson<GuestCartDto>(endpoint, { signal }, { toastOnError: false }),
});

export function useGuestCart() {
  return useQuery(options);
}

export function useChangeGuestCart() {
  const client = useQueryClient();
  return useMutation({
    scope: { id: "guest-cart" },
    mutationFn: async (change: CartChange) => {
      await client.cancelQueries({ queryKey: options.queryKey });
      return requestJson<GuestCartDto>(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      });
    },
    onSuccess: (cart) => client.setQueryData(options.queryKey, cart),
    onError: () => client.invalidateQueries({ queryKey: options.queryKey }),
  });
}
