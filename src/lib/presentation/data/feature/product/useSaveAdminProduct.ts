import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/presentation/ui/feedback/api-error";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";
import { adminProductsKey, type AdminProductDto } from "./useGetAdminProducts";

export interface SaveAdminProductInput {
  name: string;
  sku: string;
  slug: string;
  price_toman: number;
  description: string;
  image?: { url: string; alt: string } | null;
  status: AdminProductDto["status"];
}

export interface UseSaveAdminProductReturn {
  save: (input: SaveAdminProductInput) => Promise<void>;
  isSaving: boolean;
  errorReason: string | null;
  reset: () => void;
}

export default function useSaveAdminProduct(existing?: {
  id: string;
  updated_at: string;
}): UseSaveAdminProductReturn {
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: SaveAdminProductInput) =>
      requestJson<AdminProductDto>(
        existing
          ? `/api/admin/products/${encodeURIComponent(existing.id)}`
          : "/api/admin/products",
        {
          method: existing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            existing
              ? { ...input, expected_updated_at: existing.updated_at }
              : input,
          ),
        },
        { toastOnError: false },
      ),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: adminProductsKey, exact: true }),
  });
  return {
    save: async (values) => {
      await mutation.mutateAsync(values);
    },
    isSaving: mutation.isPending,
    errorReason:
      mutation.error instanceof ApiClientError
        ? (mutation.error.body.reason ?? "fallback")
        : mutation.isError
          ? "fallback"
          : null,
    reset: mutation.reset,
  };
}
