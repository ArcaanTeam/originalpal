"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  collect,
  DEFAULT_PAGE_SIZE,
  initialCollectionQuery,
  type CollectionQuery,
  type CollectionValue,
} from "@/lib/application/collection/collection";
import { Button } from "./button";
import { Input } from "./input";

export type CollectionColumn = {
  key: string;
  label: string;
  sortable?: boolean;
  searchable?: boolean;
  hidden?: boolean;
  options?: { value: string; label: string }[];
};

export type CollectionRow = {
  id: string;
  values: Record<string, CollectionValue>;
  cells?: Record<string, ReactNode>;
};

type Pagination = {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};
const format = new Intl.NumberFormat("fa-IR");
const selectClass = "min-h-11 rounded-md border bg-field px-3 text-sm";

export function CollectionTable({
  label,
  columns,
  rows,
  empty = "رکوردی برای نمایش وجود ندارد.",
  remote,
}: {
  label: string;
  columns: CollectionColumn[];
  rows: CollectionRow[];
  empty?: string;
  remote?: {
    query: CollectionQuery;
    pagination: Pagination;
    pending?: boolean;
    onChange(query: CollectionQuery): void;
  };
}) {
  const [local, setLocal] = useState(initialCollectionQuery);
  const id = useId();
  const query = remote?.query ?? local;
  const setQuery = remote?.onChange ?? setLocal;
  const result = remote
    ? { rows, pagination: remote.pagination }
    : collect(rows, query, {
        fields: Object.fromEntries(
          columns.map(({ key }) => [
            key,
            (row: CollectionRow) => row.values[key] ?? null,
          ]),
        ),
        search: columns
          .filter((column) => column.searchable)
          .map(({ key }) => key),
        id: (row) => row.id,
      });
  const { page, pageCount, total } = result.pagination;
  const visibleColumns = columns.filter(({ hidden }) => !hidden);
  const search = columns.some((column) => column.searchable);
  const changepage = (next: number) => setQuery({ ...query, page: next });

  return (
    <section
      aria-label={label}
      aria-busy={remote?.pending}
      className="min-w-0 overflow-hidden rounded-xl border bg-card"
    >
      <div className="flex flex-wrap items-end gap-3 border-b p-3">
        {search && (
          <label
            htmlFor={id}
            className="grid min-w-0 flex-1 basis-44 gap-1 text-sm"
          >
            جست‌وجو در {label}
            <Input
              id={id}
              type="search"
              maxLength={200}
              value={query.q}
              onChange={(event) =>
                setQuery({ ...query, page: 1, q: event.target.value })
              }
              className="min-h-11"
            />
          </label>
        )}
        {columns
          .filter(({ options }) => options?.length)
          .map(({ key, label: filterLabel, options }) => (
            <label key={key} className="grid gap-1 text-sm">
              {filterLabel}
              <select
                className={selectClass}
                value={query.filters[key] ?? ""}
                onChange={(event) => {
                  const filters = { ...query.filters };
                  if (event.target.value) filters[key] = event.target.value;
                  else delete filters[key];
                  setQuery({ ...query, page: 1, filters });
                }}
              >
                <option value="">همه</option>
                {options?.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        {(query.q || Object.keys(query.filters).length > 0) && (
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => setQuery({ ...query, page: 1, q: "", filters: {} })}
          >
            پاک کردن فیلترها
          </Button>
        )}
      </div>
      <div
        className="overflow-x-auto"
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <table className="w-full text-sm">
          <caption className="sr-only">{label}</caption>
          <thead className="bg-muted/50">
            <tr>
              {visibleColumns.map(({ key, label: title, sortable }) => {
                const direction =
                  query.sort === key
                    ? "ascending"
                    : query.sort === `-${key}`
                      ? "descending"
                      : undefined;
                const Icon =
                  direction === "ascending"
                    ? ArrowUp
                    : direction === "descending"
                      ? ArrowDown
                      : ArrowUpDown;
                return (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={direction}
                    className="px-3 py-1 text-start font-semibold"
                  >
                    {sortable ? (
                      <button
                        type="button"
                        className="inline-flex min-h-11 items-center gap-2 text-start hover:text-brand"
                        onClick={() =>
                          setQuery({
                            ...query,
                            page: 1,
                            sort:
                              direction === "ascending"
                                ? `-${key}`
                                : direction === "descending"
                                  ? undefined
                                  : key,
                          })
                        }
                      >
                        {title}{" "}
                        <Icon className="size-4 shrink-0" aria-hidden="true" />
                      </button>
                    ) : (
                      <span className="inline-flex min-h-11 items-center">
                        {title}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row) => (
              <tr key={row.id} className="border-t even:bg-muted/20">
                {visibleColumns.map(({ key }, index) => {
                  const value = row.cells?.[key] ?? row.values[key] ?? "—";
                  return index === 0 ? (
                    <th
                      key={key}
                      scope="row"
                      className="px-3 py-3 text-start align-top font-medium"
                    >
                      {value}
                    </th>
                  ) : (
                    <td key={key} className="px-3 py-3 align-top">
                      {value}
                    </td>
                  );
                })}
              </tr>
            ))}
            {!result.rows.length && (
              <tr>
                <td
                  colSpan={visibleColumns.length}
                  className="p-8 text-center text-muted-foreground"
                >
                  {query.q || Object.keys(query.filters).length
                    ? "رکوردی با این فیلترها پیدا نشد."
                    : empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t p-3 text-sm">
        <p role="status">
          {format.format(total)} رکورد
          {pageCount > 0 &&
            ` · صفحه ${format.format(page)} از ${format.format(pageCount)}`}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2">
            تعداد در صفحه
            <select
              className={selectClass}
              value={query.pageSize}
              onChange={(event) =>
                setQuery({
                  ...query,
                  page: 1,
                  pageSize: Number(event.target.value),
                })
              }
            >
              {[
                ...new Set([
                  10,
                  DEFAULT_PAGE_SIZE,
                  25,
                  50,
                  100,
                  query.pageSize,
                ]),
              ]
                .sort((a, b) => a - b)
                .map((size) => (
                  <option key={size} value={size}>
                    {format.format(size)}
                  </option>
                ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => changepage(page - 1)}
            disabled={page <= 1}
          >
            قبلی
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            onClick={() => changepage(page + 1)}
            disabled={page >= pageCount}
          >
            بعدی
          </Button>
        </div>
      </div>
    </section>
  );
}
