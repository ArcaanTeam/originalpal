import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminOrderUI from "./AdminOrderUI";

it("shows the product identity, selected option and image for an order line", () => {
  render(
    <AdminOrderUI
      order={{
        href: "/",
        number: "۱۲۳",
        status: "پرداخت شده",
        statusKey: "paid",
        total: "۱۰۰",
        date: "",
        expiry: null,
      }}
      orderId="order-id"
      address=""
      shipping=""
      contact=""
      itemsSubtotal="۱۰۰"
      fulfillment={[]}
      payments={[]}
      receiptDelivery={null}
      translations={getDictionary().orders}
      lines={[
        {
          id: "variant-id",
          name: "هدفون",
          amount: "۱۰۰",
          productId: "product-id",
          quantity: "۲",
          option: "مشکی / بزرگ",
          imageUrl: "/preview-products/headphones.webp",
          sku: "SKU",
        },
      ]}
    />,
  );
  expect(screen.getByText("order-id")).toBeInTheDocument();
  expect(screen.getByText("product-id")).toBeInTheDocument();
  expect(screen.getByText("مشکی / بزرگ")).toBeInTheDocument();
  expect(screen.getByRole("img", { name: "هدفون" })).toBeInTheDocument();
});
