import { expect, it } from "vitest";
import { collect, parseCollection } from "./collection";

const rows = [
  { id: "b", name: "هدفون", status: "live", price: 20 },
  { id: "a", name: "هدفون", status: "live", price: 20 },
  { id: "c", name: "شارژر", status: "draft", price: 1 },
];
const fields = {
  name: (row: (typeof rows)[number]) => row.name,
  price: (row: (typeof rows)[number]) => row.price,
  status: (row: (typeof rows)[number]) => row.status,
};

it("filters, sorts by raw value, breaks ties, and clamps a stale page", () => {
  const query = parseCollection(
    new URLSearchParams("q=هدفون&status=live&sort=-price&page=9&pageSize=1"),
    {
      sorts: ["price"],
      filters: { status: ["live", "draft"] },
    },
  );
  expect(
    collect(rows, query, { fields, search: ["name"], id: (row) => row.id }),
  ).toEqual({
    rows: [rows[0]],
    pagination: { page: 2, pageSize: 1, total: 2, pageCount: 2 },
  });
});

it("rejects unknown sort fields, invalid filters, and excessive page sizes", () => {
  const config = { sorts: ["price"], filters: { status: ["live"] } };
  for (const input of [
    "sort=password",
    "status=bad",
    "pageSize=101",
    "page=0",
    "sort=price&sort=price",
  ]) {
    expect(() => parseCollection(new URLSearchParams(input), config)).toThrow();
  }
});

it("defaults to twelve rows when page size is omitted", () => {
  expect(parseCollection(new URLSearchParams(), { sorts: [] }).pageSize).toBe(
    12,
  );
});
