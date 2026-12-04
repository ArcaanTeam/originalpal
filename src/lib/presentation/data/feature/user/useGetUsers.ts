import { useQuery } from "@tanstack/react-query";
import type {
  CollectionPagination,
  CollectionQuery,
} from "@/lib/application/collection/collection";
import { requestJson } from "@/lib/presentation/ui/feedback/request-json";
import { usersQueryOptions } from "@/lib/presentation/ui/query/options/users";
import type { UserSummaryDto } from "./types";

export interface UseGetUsersReturn {
  users: UserSummaryDto[];
  pagination?: CollectionPagination;
  pending?: boolean;
  succeed: boolean | null;
  refetch: () => void;
}

export default function useGetUsers(
  collection?: CollectionQuery,
): UseGetUsersReturn {
  const query = useQuery(usersQueryOptions(requestJson, collection));
  return {
    users: query.data?.users ?? [],
    pagination: query.data?.pagination,
    pending: query.isFetching,
    succeed: query.isPending ? null : query.isSuccess,
    refetch: () => {
      void query.refetch();
    },
  };
}
