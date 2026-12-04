import {
  collect,
  CollectionQueryError,
  parseCollection,
} from "@/lib/application/collection/collection";
import { validationError } from "@/lib/application/errors";

export function readCollectionQuery(
  params: URLSearchParams,
  rules: Parameters<typeof parseCollection>[1],
) {
  try {
    return parseCollection(params, rules);
  } catch (error) {
    if (!(error instanceof CollectionQueryError)) throw error;
    throw validationError("invalid collection query", [
      {
        field: error.field,
        code: "invalid_collection_parameter",
        message: error.message,
      },
    ]);
  }
}

export function wantsCollection(
  params: URLSearchParams,
  filterKeys: string[] = [],
) {
  return ["q", "sort", "page", "pageSize", ...filterKeys].some((field) =>
    params.has(field),
  );
}

export function collectionPayload<T extends object, K extends string>(
  params: URLSearchParams | undefined,
  key: K,
  rows: T[],
  config: {
    id(row: T): string;
    search: (keyof T & string)[];
    sorts: (keyof T & string)[];
    filters?: Partial<Record<keyof T & string, readonly string[]>>;
  },
) {
  const filters = config.filters ?? {};
  if (!params || !wantsCollection(params, Object.keys(filters)))
    return { [key]: rows };
  const query = readCollectionQuery(params, { sorts: config.sorts, filters });
  const fields = Object.fromEntries(
    [...config.search, ...config.sorts, ...Object.keys(filters)].map(
      (field) => [
        field,
        (row: T) => {
          const value = row[field as keyof T];
          if (value instanceof Date) return value.getTime();
          if (
            typeof value === "number" ||
            typeof value === "string" ||
            typeof value === "boolean"
          )
            return value;
          return null;
        },
      ],
    ),
  );
  const result = collect(rows, query, {
    fields,
    search: config.search,
    id: config.id,
  });
  return { [key]: result.rows, pagination: result.pagination };
}

export const privateCollectionHeaders = {
  "Cache-Control": "private, no-store",
};
