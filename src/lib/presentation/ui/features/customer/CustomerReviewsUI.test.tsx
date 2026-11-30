import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import CustomerReviewsUI from "./CustomerReviewsUI";

it("shows review moderation status and links to a published product", () => {
  render(
    <CustomerReviewsUI
      items={[
        {
          id: "review",
          product: "هدفون",
          productHref: "/store/product/headphone",
          title: "کیفیت خوب",
          body: "برای سفر مناسب است.",
          rating: "۴ از ۵",
          status: "در انتظار بررسی",
          date: "۱۴۰۵/۰۹/۰۹",
        },
      ]}
      translations={{
        title: "دیدگاه‌های من",
        empty: "دیدگاهی ثبت نشده",
        account: "حساب کاربری",
        next: "بعدی",
        previous: "قبلی",
      }}
    />,
  );
  expect(screen.getByText("در انتظار بررسی")).toBeVisible();
  expect(screen.getByRole("link", { name: "هدفون" })).toHaveAttribute(
    "href",
    "/store/product/headphone",
  );
});
