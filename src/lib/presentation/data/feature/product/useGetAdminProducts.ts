import { queryOptions, useQuery } from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export const adminProductsKey = ["admin", "products"] as const;

export interface AdminProductDto {
  id: string;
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
  succeed: boolean | null;
  retry: () => void;
}

const adminProductsOptions = queryOptions({
  queryKey: adminProductsKey,
  queryFn: ({ signal }) =>
    requestJson<{ products: AdminProductDto[] }>(
      "/api/admin/products",
      { signal },
      { toastOnError: false },
    ),
});

export default function useGetAdminProducts(): UseGetAdminProductsReturn {
  const query = useQuery(adminProductsOptions);
  return {
    products: query.data?.products ?? [],
    succeed: query.isPending ? null : query.isSuccess,
    retry: () => void query.refetch(),
  };
}
