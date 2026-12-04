import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import {
  collectionSearchParams,
  initialCollectionQuery,
  type CollectionPagination,
} from "@/lib/application/collection/collection";
import { userKeys } from "@/lib/presentation/data/feature/user/keys";
import type { UserSummaryDto } from "@/lib/presentation/data/feature/user/types";
import type { JsonRequestFn } from "./json-request";

export function usersQueryOptions(
  fetchJson: JsonRequestFn,
  collection = initialCollectionQuery,
) {
  const params = collectionSearchParams(collection).toString();
  return queryOptions({
    queryKey: [...userKeys.list(), params],
    queryFn: ({ signal }) =>
      fetchJson<{ users: UserSummaryDto[]; pagination?: CollectionPagination }>(
        `/api/users?${params}`,
        { signal },
      ),
    placeholderData: keepPreviousData,
  });
}
