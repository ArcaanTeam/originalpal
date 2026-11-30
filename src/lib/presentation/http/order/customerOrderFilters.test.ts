import { expect, it } from "vitest";
import {
  parseCustomerOrderFilters,
  customerOrdersHref,
} from "./customerOrderFilters";

it("preserves the status when paging through older orders", () => {
  const filters = parseCustomerOrderFilters({
    status: "shipped",
    before: "۲۵",
  });
  expect(filters).toEqual({ status: "shipped", before: 25 });
  expect(customerOrdersHref({ ...filters, before: 20 })).toBe(
    "/store/account/orders?status=shipped&before=20",
  );
});

it("ignores repeated or unsupported status values and invalid cursors", () => {
  expect(
    parseCustomerOrderFilters({ status: ["paid", "shipped"], before: "-5" }),
  ).toEqual({ status: undefined, before: undefined });
  expect(
    parseCustomerOrderFilters({ status: "archived", before: "0" }),
  ).toEqual({ status: undefined, before: undefined });
});
