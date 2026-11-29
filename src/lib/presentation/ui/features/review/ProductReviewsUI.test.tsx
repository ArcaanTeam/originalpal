// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import ProductReviewsUI from "./ProductReviewsUI";

it("shows the average and published feedback", () => {
  render(
    <ProductReviewsUI
      heading="دیدگاه‌ها"
      summary="۴٫۵ از ۵"
      empty="بدون دیدگاه"
      reviews={[
        {
          id: "1",
          author: "خریدار",
          rating: "۵ از ۵",
          title: "کیفیت عالی",
          body: "راضی بودم.",
        },
      ]}
    />,
  );
  expect(screen.getByRole("heading", { name: "دیدگاه‌ها" })).toBeTruthy();
  expect(screen.getByText("۴٫۵ از ۵")).toBeTruthy();
  expect(screen.getByText("راضی بودم.")).toBeTruthy();
});
