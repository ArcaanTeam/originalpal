import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import ProductVariantPurchase from "./ProductVariantPurchase";

vi.mock("@/lib/presentation/ui/features/cart/AddToGuestCart", () => ({
  default: ({ variantId }: { variantId: string }) => (
    <button>Buy {variantId}</button>
  ),
}));

it("shows the selected variant's SKU, price, stock and cart action", () => {
  render(
    <ProductVariantPurchase
      variants={[
        {
          id: "default",
          sku: "BASE",
          label: "مشکی",
          priceLabel: "۱۰۰ تومان",
          availability: { available: true, label: "موجود" },
        },
        {
          id: "blue",
          sku: "BLUE",
          label: "آبی",
          priceLabel: "۱۲۰ تومان",
          availability: { available: true, label: "موجود" },
        },
        {
          id: "white",
          sku: "WHITE",
          label: "سفید",
          priceLabel: "۱۴۰ تومان",
          availability: { available: false, label: "ناموجود" },
        },
      ]}
    />,
  );
  expect(screen.getByRole("button", { name: "Buy default" })).toBeVisible();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "blue" } });
  expect(screen.getByText("BLUE")).toBeVisible();
  expect(screen.getByText("۱۲۰ تومان")).toBeVisible();
  expect(screen.getByRole("button", { name: "Buy blue" })).toBeVisible();
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "white" },
  });
  expect(screen.getByText("ناموجود")).toBeVisible();
  expect(screen.queryByRole("button")).toBeNull();
});
