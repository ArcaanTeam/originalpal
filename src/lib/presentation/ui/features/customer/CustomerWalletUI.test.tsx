import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import CustomerWalletUI from "./CustomerWalletUI";

const labels = getDictionary();
const translations = {
  ...labels.wallet,
  account: labels.customer.account,
  order: labels.orders.order,
};

it("shows a zero balance and an empty history", () => {
  render(
    <CustomerWalletUI
      balance="۰ تومان"
      entries={[]}
      translations={translations}
    />,
  );
  expect(screen.getByText("۰ تومان")).toBeVisible();
  expect(screen.getByText(labels.wallet.empty)).toBeVisible();
});

it("shows a refund credit, resulting balance, and its original order", () => {
  render(
    <CustomerWalletUI
      balance="۱۲۰ تومان"
      entries={[
        {
          id: "entry",
          orderHref: "/store/orders/order",
          orderNumber: "۱۲۳",
          amount: "۱۰۰ تومان",
          balanceAfter: "۱۲۰ تومان",
          date: "۱۴۰۵/۰۹/۰۸",
        },
      ]}
      translations={translations}
    />,
  );
  expect(screen.getByText("+۱۰۰ تومان")).toBeVisible();
  expect(screen.getByRole("link", { name: "سفارش شماره ۱۲۳" })).toHaveAttribute(
    "href",
    "/store/orders/order",
  );
});
