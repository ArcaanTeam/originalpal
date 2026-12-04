import { expect, it } from "vitest";
import { catalogDetailsSchema } from "./catalogDetailsSchema";

const fixture = {
  updatedAt: "2026-02-01T10:00:00.000Z",
  brandSlug: "soundcore",
  gallery: [{ url: "/preview/catalog/soundcore.jpg", alt: "هدفون آبی" }],
  specifications: [
    { key: "weight", label: "وزن", value: "۲۷۰ گرم", filterable: true },
  ],
  variants: [{ sku: "Q20I-BLUE", optionLabel: "آبی", priceToman: 3450000 }],
};

it("accepts a saved product with gallery, filterable specs and a priced option", () => {
  expect(catalogDetailsSchema.parse(fixture)).toEqual(fixture);
});

it("rejects unsafe images, duplicate attribute keys and ambiguous variant SKUs", () => {
  expect(
    catalogDetailsSchema.safeParse({
      ...fixture,
      gallery: [{ url: "//unknown.example/photo", alt: "test" }],
    }).success,
  ).toBe(false);
  expect(
    catalogDetailsSchema.safeParse({
      ...fixture,
      specifications: [
        ...fixture.specifications,
        { ...fixture.specifications[0], value: "۲۸۰ گرم" },
      ],
    }).success,
  ).toBe(false);
  expect(
    catalogDetailsSchema.safeParse({
      ...fixture,
      variants: [
        ...fixture.variants,
        { ...fixture.variants[0], optionLabel: "قرمز" },
      ],
    }).success,
  ).toBe(false);
});
