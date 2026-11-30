import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import PendingCheckoutOrdersUI from "./PendingCheckoutOrdersUI";

it("offers a payment link for each active reservation and hides an empty section", () => {
  const translations = {
    title: "سفارش‌های در انتظار پرداخت",
    payment: "ادامهٔ پرداخت",
    order: "سفارش شماره",
  };
  const { rerender } = render(
    <PendingCheckoutOrdersUI orders={[]} translations={translations} />,
  );
  expect(screen.queryByRole("region")).toBeNull();
  rerender(
    <PendingCheckoutOrdersUI
      orders={[
        {
          id: "pending",
          label: "۲۱",
          expires: "۱ آذر",
          expiresAt: "2026-11-22T00:00:00Z",
        },
      ]}
      translations={translations}
    />,
  );
  expect(
    screen.getByRole("link", { name: "ادامهٔ پرداخت سفارش شماره ۲۱" }),
  ).toHaveAttribute("href", "/store/checkout/payment?order=pending");
});
