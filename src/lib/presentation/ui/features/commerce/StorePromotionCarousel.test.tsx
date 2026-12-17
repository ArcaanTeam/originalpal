import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StorePromotionCarousel from "./StorePromotionCarousel";

it("lets shoppers browse the live promotions without auto-advancing", () => {
  render(
    <StorePromotionCarousel
      promotions={[
        {
          id: "first",
          title: "صدای دلخواه",
          description: "هدفون‌ها",
          actionLabel: "دیدن هدفون‌ها",
          href: "/store/category/headphones",
          image: {
            url: "/preview-products/soundcore-q20i-front.webp",
            alt: "هدفون",
          },
        },
        {
          id: "second",
          title: "شارژ همراه",
          description: "شارژرها",
          actionLabel: "دیدن شارژرها",
          href: "/store/category/charging",
          image: { url: "/preview-products/anker-nano-30w.webp", alt: "شارژر" },
        },
      ]}
      translations={{
        title: "پیشنهادهای فروشگاه",
        next: "پیشنهاد بعدی",
        previous: "پیشنهاد قبلی",
      }}
    />,
  );
  expect(screen.getByRole("img", { name: "هدفون" })).toHaveAttribute(
    "loading",
    "eager",
  );
  expect(screen.getByRole("link", { name: "دیدن هدفون‌ها" })).toHaveAttribute(
    "href",
    "/store/category/headphones",
  );
  expect(screen.getByRole("button", { name: "پیشنهاد قبلی" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "پیشنهاد بعدی" }));
  expect(screen.getByRole("link", { name: "دیدن شارژرها" })).toHaveAttribute(
    "href",
    "/store/category/charging",
  );
  expect(screen.getByRole("button", { name: "پیشنهاد بعدی" })).toBeDisabled();
});
