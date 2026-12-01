import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreFaqUI from "./StoreFaqUI";

it("presents answers in native disclosures and links back to the store", () => {
  render(
    <StoreFaqUI
      items={[
        {
          id: "delivery",
          question: "سفارش چه زمانی می‌رسد؟",
          answer: "زمان تقریبی در صفحهٔ ارسال نمایش داده می‌شود.",
        },
      ]}
      translations={{
        search: "جست‌وجو",
        clearSearch: "پاک کردن جست‌وجو",
        noMatches: "نتیجه‌ای نیست",
        title: "پرسش‌های متداول",
        empty: "پرسشی ثبت نشده",
        back: "بازگشت به فروشگاه",
      }}
    />,
  );
  const question = screen.getByText("سفارش چه زمانی می‌رسد؟");
  const disclosure = question.closest("details");
  expect(disclosure).not.toHaveAttribute("open");
  fireEvent.click(question);
  expect(disclosure).toHaveAttribute("open");
  expect(
    screen.getByRole("link", { name: "بازگشت به فروشگاه" }),
  ).toHaveAttribute("href", "/store");
});
