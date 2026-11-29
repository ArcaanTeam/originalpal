import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

interface InventoryDto {
  items: {
    variantId: string;
    sku: string;
    name: string;
    onHand: number;
    reserved: number;
    lowThreshold: number;
  }[];
  adjustments: {
    id: string;
    variantId: string;
    actorId: string;
    actorUsername: string | null;
    delta: number;
    reason: string;
    balanceAfter: number;
    createdAt: string;
  }[];
}

const endpoint = "/api/admin/inventory";
const options = queryOptions({
  queryKey: ["admin", "inventory"],
  queryFn: ({ signal }) =>
    requestJson<InventoryDto>(endpoint, { signal }, { toastOnError: false }),
});

export default function useAdminInventory() {
  const client = useQueryClient();
  const query = useQuery(options);
  const mutation = useMutation({
    mutationFn: (command: {
      id: string;
      variantId: string;
      delta: number;
      reason: string;
    }) =>
      requestJson(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(command),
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
