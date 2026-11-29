import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export interface DeliveryRateDto {
  method: string;
  label: string;
  province: string | null;
  city: string | null;
  priceToman: number;
  freeAtToman: number | null;
  etaDays: number;
  active: boolean;
}

const endpoint = "/api/admin/shipping";
const options = queryOptions({
  queryKey: ["admin", "delivery-rates"],
  queryFn: ({ signal }) =>
    requestJson<{ rates: DeliveryRateDto[] }>(
      endpoint,
      { signal },
      { toastOnError: false },
    ),
});

export function useAdminDeliveryRates() {
  const client = useQueryClient();
  const query = useQuery(options);
  const mutation = useMutation({
    mutationFn: (rate: DeliveryRateDto) =>
      requestJson(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rate),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: options.queryKey }),
  });
  return {
    data: query.data,
    failed: query.isError,
    retry: () => void query.refetch(),
    save: mutation.mutateAsync,
    saving: mutation.isPending,
  };
}
