import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreProductCards from "./StoreProductCards";

it("prioritizes the first catalog photo and serves responsive local images", () => {
  const products = ["first", "second"].map((slug) => ({
    slug,
    href: "/store/product/" + slug,
    name: slug,
    description: "",
    priceLabel: "100",
    availability: { available: true, label: "available" },
    image: { url: "/api/store/catalog-media/" + slug + ".webp", alt: slug },
  }));
  render(
    <StoreProductCards
      prioritizeFirst
      products={products}
      translations={{ viewProduct: "view" }}
    />,
  );
  const [first, second] = screen.getAllByRole("img");
  expect(first).toHaveAttribute("loading", "eager");
  expect(first).toHaveAttribute(
    "srcset",
    expect.stringContaining("/_next/image"),
  );
  expect(second).toHaveAttribute("loading", "lazy");
});
