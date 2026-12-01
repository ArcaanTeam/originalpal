import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import CustomerReturnsUI from "./CustomerReturnsUI";

const translations = {
  title: "درخواست‌های مرجوعی",
  account: "حساب کاربری",
  order: "سفارش",
  empty: "هنوز درخواست مرجوعی ثبت نکرده‌اید.",
  quantity: "تعداد",
  reason: "دلیل",
  newRequest: "درخواست مرجوعی جدید",
  noEligibleOrders: "سفارش قابل مرجوعی ندارید.",
  window: "مهلت درخواست مرجوعی تا ۷ روز پس از تحویل است.",
  walletCredit: "واریز به کیف پول",
};

it("shows an empty state and a link back to the account", () => {
  render(
    <CustomerReturnsUI
      items={[]}
      eligibleOrders={[]}
      translations={translations}
    />,
  );
  expect(screen.getByText(translations.empty)).toBeVisible();
  expect(screen.getByText(translations.noEligibleOrders)).toBeVisible();
  expect(
    screen.getByRole("link", { name: translations.account }),
  ).toHaveAttribute("href", "/store/account/profile");
});

it("shows the status, reason and associated order for a return", () => {
  render(
    <CustomerReturnsUI
      eligibleOrders={[
        { href: "/store/orders/eligible#return-section", label: "سفارش ۱۲۴" },
      ]}
      items={[
        {
          id: "request",
          orderId: "order",
          orderNumber: "۱۲۳",
          productName: "هدفون",
          quantity: "۱",
          reason: "خرابی",
          description: "روشن نمی‌شود",
          status: "در انتظار بررسی",
          createdAt: "۱۴۰۵/۰۹/۰۸",
        },
      ]}
      translations={translations}
    />,
  );
  const newRequest = screen.getByRole("region", {
    name: translations.newRequest,
  });
  expect(newRequest).toBeVisible();
  expect(screen.getByRole("link", { name: "سفارش ۱۲۴" })).toHaveAttribute(
    "href",
    "/store/orders/eligible#return-section",
  );
  expect(screen.getByRole("link", { name: "سفارش ۱۲۳" })).toHaveAttribute(
    "href",
    "/store/orders/order",
  );
  for (const label of ["هدفون", "در انتظار بررسی", "خرابی", "روشن نمی‌شود"]) {
    expect(screen.getByText(label)).toBeVisible();
  }
});
