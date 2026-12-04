"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition, type ComponentProps } from "react";
import {
  collectionSearchParams,
  type CollectionPagination,
  type CollectionQuery,
} from "@/lib/application/collection/collection";
import { CollectionTable } from "./collection-table";

type TableProps = Omit<ComponentProps<typeof CollectionTable>, "remote">;

export function RoutedCollectionTable({
  state,
  ...props
}: TableProps & {
  state?: { query: CollectionQuery; pagination: CollectionPagination };
}) {
  return state ? (
    <RemoteTable {...props} state={state} />
  ) : (
    <CollectionTable {...props} />
  );
}

function RemoteTable({
  state,
  ...props
}: TableProps & {
  state: { query: CollectionQuery; pagination: CollectionPagination };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useOptimistic(state.query);
  return (
    <CollectionTable
      {...props}
      remote={{
        query,
        pagination: state.pagination,
        pending,
        onChange(next) {
          startTransition(() => {
            setQuery(next);
            router.replace(`${pathname}?${collectionSearchParams(next)}`, {
              scroll: false,
            });
          });
        },
      }}
    />
  );
}
