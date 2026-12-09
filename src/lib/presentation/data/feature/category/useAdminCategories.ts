import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";

export type CategoryDto = {
  id: string;
  parentId: string | null;
  path: string;
  name: string;
  slug: string;
};
export type CategoryFields = {
  name: string;
  slug: string;
  parentId: string | null;
};
export type CategoryCommand =
  | { id: string; delete: true }
  | (CategoryFields & { id?: string })
  | { categoryId: string; productId: string; assigned: boolean };

const endpoint = "/api/admin/categories";
const options = queryOptions({
  queryKey: ["admin", "categories"],
  queryFn: ({ signal }) =>
    requestJson<{
      categories: CategoryDto[];
      assignments: { categoryId: string; productId: string }[];
    }>(endpoint, { signal }, { toastOnError: false }),
});

export default function useAdminCategories() {
  const client = useQueryClient();
  const query = useQuery(options);
  const mutation = useMutation({
    mutationFn: (command: CategoryCommand) =>
      requestJson(
        "id" in command && command.id
          ? `${endpoint}/${encodeURIComponent(command.id)}`
          : endpoint,
        {
          method:
            "delete" in command
              ? "DELETE"
              : "assigned" in command
                ? "PUT"
                : command.id
                  ? "PATCH"
                  : "POST",
          headers: { "Content-Type": "application/json" },
          body: "delete" in command ? undefined : JSON.stringify(command),
        },
      ),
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
