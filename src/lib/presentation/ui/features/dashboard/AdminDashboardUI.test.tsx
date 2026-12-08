import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import AdminDashboardUI from "./AdminDashboardUI";

it("renders supplied metrics and links recent orders to their detail pages", () => {
  render(
    <AdminDashboardUI
      metrics={[{ label: "پرداخت‌های ثبت‌شده", value: "۲٬۵۰۰ تومان" }]}
      orders={[
        {
          href: "/admin/orders/example",
          number: "۱۰۴۸",
          date: "۱۴۰۵/۰۹/۱۷",
          status: "پرداخت‌شده",
          total: "۲٬۵۰۰ تومان",
        },
      ]}
    />,
  );
  expect(screen.getByText("۲٬۵۰۰ تومان", { selector: "dd" })).toBeVisible();
  expect(screen.getByRole("link", { name: "۱۰۴۸" })).toHaveAttribute(
    "href",
    "/admin/orders/example",
  );
});
