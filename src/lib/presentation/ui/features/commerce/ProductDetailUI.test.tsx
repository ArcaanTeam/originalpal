import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ProductDetailUI from "./ProductDetailUI";

describe("ProductDetailUI", () => {
  it("shows the product identity, description, and Toman price", () => {
    render(
      <ProductDetailUI
        product={{
          name: "Galaxy A55",
          sku: "SKU-1",
          description: "256 GB storage",
          priceLabel: "۲۳٬۸۹۰٬۰۰۰ تومان",
        }}
      />,
    );

    expect(screen.getByRole("heading", { name: "Galaxy A55" })).toBeTruthy();
    expect(screen.getByText("256 GB storage")).toBeTruthy();
    expect(screen.getByText("۲۳٬۸۹۰٬۰۰۰ تومان")).toBeTruthy();
  });
});
