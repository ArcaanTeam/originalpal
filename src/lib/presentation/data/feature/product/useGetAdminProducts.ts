import {
  keepPreviousData,
  queryOptions,
  useQuery,
} from "@tanstack/react-query";
import {
  collectionSearchParams,
  type CollectionPagination,
  type CollectionQuery,
} from "@/lib/application/collection/collection";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export const adminProductsKey = ["admin", "products"] as const;

export interface AdminProductDto {
  id: string;
  display_id?: number;
  name: string;
  sku: string;
  slug: string;
  price_toman: number;
  description: string;
  image?: { url: string; alt: string } | null;
  updated_at: string;
  status: "Draft" | "Published" | "Archived";
}

export interface UseGetAdminProductsReturn {
  products: AdminProductDto[];
  pagination?: CollectionPagination;
  pending?: boolean;
  succeed: boolean | null;
  retry: () => void;
}

export default function useGetAdminProducts(
  collection?: CollectionQuery,
): UseGetAdminProductsReturn {
  const params = collection && collectionSearchParams(collection).toString();
  const query = useQuery(
    queryOptions({
      queryKey: params ? [...adminProductsKey, params] : adminProductsKey,
      queryFn: ({ signal }) =>
        requestJson<{
          products: AdminProductDto[];
          pagination?: CollectionPagination;
        }>(
          params ? `/api/admin/products?${params}` : "/api/admin/products",
          { signal },
          { toastOnError: false },
        ),
      placeholderData: keepPreviousData,
    }),
  );
  return {
    products: query.data?.products ?? [],
    pagination: query.data?.pagination,
    pending: query.isFetching,
    succeed: query.isPending ? null : query.isSuccess,
    retry: () => void query.refetch(),
  };
}
