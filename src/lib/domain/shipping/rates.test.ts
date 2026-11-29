import { expect, it } from "vitest";
import { quoteDeliveryRates } from "./rates";

it("prefers the most specific destination and applies free shipping at the threshold", () => {
  const base = {
    method: "standard",
    label: "Standard",
    priceToman: 100,
    freeAtToman: 500,
    etaDays: 3,
  };
  const rates = [
    { ...base, province: null, city: null },
    { ...base, province: "تهران", city: null, priceToman: 80 },
    { ...base, province: "تهران", city: "ری", priceToman: 60 },
  ];
  expect(
    quoteDeliveryRates(rates, { province: " تهران ", city: "ري" }, "499"),
  ).toEqual([
    { method: "standard", label: "Standard", priceToman: "60", etaDays: 3 },
  ]);
  expect(
    quoteDeliveryRates(rates, { province: "تهران", city: "ری" }, "500")[0]
      ?.priceToman,
  ).toBe("0");
});
