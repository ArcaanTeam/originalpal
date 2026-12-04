import { queryOptions } from "@tanstack/react-query";
import {
  collectionSearchParams,
  initialCollectionQuery,
  type CollectionPagination,
} from "@/lib/application/collection/collection";
import {
  fileKeys,
  type FileListScopeDto,
} from "@/lib/presentation/data/feature/file/keys";
import type { FileListResponseDto } from "@/lib/presentation/data/feature/file/types";
import type { JsonRequestFn } from "./json-request";

export function filesQueryOptions(
  fetchJson: JsonRequestFn,
  scope: FileListScopeDto = "own",
  collection = initialCollectionQuery,
) {
  const query = collectionSearchParams(collection);
  query.set("scope", scope);
  const params = query.toString();
  return queryOptions({
    queryKey: [...fileKeys.list(scope), params],
    queryFn: ({ signal }) =>
      fetchJson<FileListResponseDto & { pagination?: CollectionPagination }>(
        `/api/files?${params}`,
        { signal },
      ),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === scope ? previous : undefined,
  });
}
