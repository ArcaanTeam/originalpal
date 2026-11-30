import { expect, it } from "vitest";
import { parseStoreSearchOptions } from "@/lib/presentation/http/product/storeCatalogQuery";
import { storeResultsHref } from "./storeSearchOptions";

it("normalizes a page and preserves applied search filters in navigation", () => {
  const options = parseStoreSearchOptions({
    q: "  کابل USB  ",
    max: "۶۰۰۰۰۰",
    stock: "1",
    sort: "price-asc",
    page: "۲",
  });
  expect(options.page).toBe(2);
  const url = new URL(
    storeResultsHref("/store/search", options, 1),
    "http://localhost",
  );
  expect([...url.searchParams]).toEqual([
    ["q", "کابل USB"],
    ["stock", "1"],
    ["max", "600000"],
    ["sort", "price-asc"],
  ]);
});

it("normalizes invalid pages", () => {
  expect(parseStoreSearchOptions({ page: "0" }).page).toBe(1);
  expect(parseStoreSearchOptions({ page: "1e3" }).page).toBe(1);
});

it("retains valid distinct brand filters across result pages", () => {
  const options = parseStoreSearchOptions({
    brand: ["sony", "anker", "sony", "invalid brand"],
  });
  expect(options.brands).toEqual(["sony", "anker"]);
  expect(storeResultsHref("/store/products", options, 2)).toBe(
    "/store/products?brand=sony&brand=anker&page=2",
  );
});

it("groups valid specification options and preserves them across pages", () => {
  const options = parseStoreSearchOptions({
    spec: [
      "charging:USB-C",
      "noise-cancellation:دارد",
      "charging:USB-C",
      "invalid key:value",
      "empty:",
    ],
  });
  expect(options.specifications).toEqual([
    { key: "charging", values: ["USB-C"] },
    { key: "noise-cancellation", values: ["دارد"] },
  ]);
  const href = new URL(
    storeResultsHref("/store/category/digital", options, 2),
    "http://localhost",
  );
  expect(href.searchParams.getAll("spec")).toEqual([
    "charging:USB-C",
    "noise-cancellation:دارد",
  ]);
});

it("keeps best-selling sort on catalog pagination", () => {
  const options = parseStoreSearchOptions({ sort: "best-selling" });
  expect(options.sort).toBe("best-selling");
  expect(storeResultsHref("/store/products", options, 2)).toBe(
    "/store/products?sort=best-selling&page=2",
  );
});
