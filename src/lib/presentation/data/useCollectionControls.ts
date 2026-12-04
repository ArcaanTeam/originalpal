"use client";

import { useDeferredValue, useState } from "react";
import {
  initialCollectionQuery,
  type CollectionPagination,
} from "@/lib/application/collection/collection";

export function useCollectionControls() {
  const [query, setQuery] = useState(initialCollectionQuery);
  const deferred = useDeferredValue(query);
  return {
    deferred,
    reset: () => setQuery(initialCollectionQuery),
    remote(pagination?: CollectionPagination, pending?: boolean) {
      return pagination
        ? {
            query,
            pagination,
            pending: Boolean(pending) || deferred !== query,
            onChange: setQuery,
          }
        : undefined;
    },
  };
}
