import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminReturnsUI from "./AdminReturnsUI";

it("links a return to its staff order and renders its available action", () => {
  const labels = getDictionary();
  render(
    <AdminReturnsUI
      items={[
        {
          id: "return",
          orderId: "order",
          orderNumber: "۱۲۳",
          productName: "هدفون",
          status: labels.returns.status.requested,
          date: "۱۴۰۵/۰۹/۰۸",
          quantity: "۱",
          reason: "خرابی",
          description: "روشن نمی‌شود",
          actions: <button>تأیید</button>,
        },
      ]}
      translations={{ ...labels.returns, order: labels.orders.order }}
    />,
  );
  expect(screen.getByRole("link", { name: "سفارش شماره ۱۲۳" })).toHaveAttribute(
    "href",
    "/admin/orders/order",
  );
  expect(
    screen.getByRole("link", { name: labels.returns.staffDetail }),
  ).toHaveAttribute("href", "/admin/returns/return");
  expect(screen.getByText(labels.returns.status.requested)).toBeVisible();
  expect(screen.getByRole("button", { name: "تأیید" })).toBeVisible();
});
