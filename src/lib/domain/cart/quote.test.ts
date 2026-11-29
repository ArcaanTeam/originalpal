import { expect, it } from "vitest";
import { quoteCart } from "./quote";

it("quotes current prices with exact arithmetic and excludes unavailable lines", () => {
  const quote = quoteCart([
    {
      variantId: "a",
      quantity: 3,
      product: { name: "A", slug: "a", priceToman: Number.MAX_SAFE_INTEGER },
      available: 3,
    },
    {
      variantId: "b",
      quantity: 2,
      product: { name: "B", slug: "b", priceToman: 10 },
      available: 1,
    },
    { variantId: "c", quantity: 1, product: null, available: 0 },
  ]);
  expect(quote.subtotalToman).toBe("27021597764222973");
  expect(quote.lines.map((line) => line.status)).toEqual([
    "available",
    "insufficient_stock",
    "unavailable",
  ]);
});
