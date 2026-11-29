import { expect, it } from "vitest";
import { mergeCartLines } from "./merge";

it("keeps existing quantities and adds only published stock that still fits", () => {
  const product = { name: "Sample", slug: "sample", priceToman: 100 };
  const line = (variantId: string, quantity: number, available: number) => ({
    variantId,
    quantity,
    available,
    product,
  });
  expect(
    mergeCartLines(
      [line("shared", 3, 4), line("large", 99, 120)],
      [
        line("shared", 4, 4),
        line("large", 4, 120),
        line("fresh", 8, 2),
        line("sold-out", 2, 0),
        { ...line("draft", 1, 10), product: null },
      ],
    ),
  ).toEqual([
    { variantId: "shared", quantity: 4 },
    { variantId: "fresh", quantity: 2 },
  ]);
});
