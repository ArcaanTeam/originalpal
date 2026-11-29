import { queryOptions, useQuery } from "@tanstack/react-query";
import { ApiClientError } from "@/lib/presentation/ui/feedback/api-error";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";
import { adminProductsKey, type AdminProductDto } from "./useGetAdminProducts";

export interface UseGetAdminProductReturn {
  product: AdminProductDto | undefined;
  isLoading: boolean;
  notFound: boolean;
  retry: () => void;
}

function adminProductOptions(id: string) {
  return queryOptions({
    queryKey: [...adminProductsKey, id],
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    queryFn: ({ signal }) =>
      requestJson<AdminProductDto>(
        `/api/admin/products/${encodeURIComponent(id)}`,
        { signal },
        { toastOnError: false },
      ),
    retry: (failureCount, error) =>
      failureCount < 2 &&
      !(
        error instanceof ApiClientError &&
        error.body.reason === "product_not_found"
      ),
  });
}

export default function useGetAdminProduct(
  id: string,
): UseGetAdminProductReturn {
  const query = useQuery(adminProductOptions(id));
  return {
    product:
      query.isSuccess && query.isFetchedAfterMount ? query.data : undefined,
    isLoading: query.isFetching,
    notFound:
      query.error instanceof ApiClientError &&
      query.error.body.reason === "product_not_found",
    retry: () => void query.refetch(),
  };
}
