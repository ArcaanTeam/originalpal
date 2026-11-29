import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import ProductDetailUI from "./ProductDetailUI";

afterEach(async () => {
  await act(async () => cleanup());
});

describe("ProductDetailUI", () => {
  it("shows the product identity, description, and Toman price", () => {
    render(
      <ProductDetailUI
        translations={getDictionary().store}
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

it("renders the product image with its descriptive alt text", () => {
  render(
    <ProductDetailUI
      translations={getDictionary().store}
      product={{
        name: "Galaxy A55",
        sku: "SKU-1",
        description: "",
        priceLabel: "۲۵۰ تومان",
        image: {
          url: "https://cdn.example.com/phone.webp",
          alt: "نمای پشت گوشی",
        },
      }}
    />,
  );
  expect(screen.getByRole("img", { name: "نمای پشت گوشی" })).toHaveAttribute(
    "src",
    "https://cdn.example.com/phone.webp",
  );
});

it("shows unavailable stock without implying that the product can be ordered", () => {
  const { container } = render(
    <ProductDetailUI
      translations={getDictionary().store}
      product={{
        name: "Phone",
        sku: "SKU-1",
        description: "",
        priceLabel: "۲۵۰ تومان",
      }}
      availability={{ available: false, label: "ناموجود" }}
    />,
  );
  expect(screen.getByText("ناموجود")).toBeInTheDocument();
  expect(within(container).queryByRole("button")).not.toBeInTheDocument();
});
