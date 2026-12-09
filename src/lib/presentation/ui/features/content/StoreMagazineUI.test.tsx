import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import StoreMagazineUI from "./StoreMagazineUI";

afterEach(cleanup);

it("links a published buying guide from the magazine", () => {
  render(
    <StoreMagazineUI
      taxonomy={[]}
      selection={{}}
      filterLabels={{
        category: "دسته‌بندی",
        tag: "برچسب",
        all: "همه",
        apply: "اعمال فیلترها",
        clear: "پاک کردن فیلترها",
      }}
      articles={[
        {
          slug: "charger-guide",
          title: "راهنمای خرید شارژر",
          excerpt: "نکات انتخاب توان شارژر",
          date: "۱۴۰۵/۰۹/۰۹",
          author: "تحریریه",
        },
      ]}
      translations={{
        title: "مجله",
        back: "بازگشت به فروشگاه",
        empty: "مطلبی برای نمایش وجود ندارد",
      }}
    />,
  );
  expect(
    screen.getByRole("link", { name: "راهنمای خرید شارژر" }),
  ).toHaveAttribute("href", "/store/magazine/charger-guide");
  expect(screen.getByText("نکات انتخاب توان شارژر")).toBeVisible();
});

it("renders category and tag controls with selections that remain clearable", () => {
  render(
    <StoreMagazineUI
      articles={[]}
      taxonomy={[
        { slug: "digital", name: "کالای دیجیتال", kind: "category" },
        { slug: "guide", name: "راهنمای خرید", kind: "tag" },
      ]}
      selection={{ category: "digital", tag: "guide" }}
      filterLabels={{
        category: "دسته‌بندی",
        tag: "برچسب",
        all: "همه",
        apply: "اعمال فیلترها",
        clear: "پاک کردن فیلترها",
      }}
      translations={{
        title: "مجله",
        back: "بازگشت",
        empty: "مطلبی برای نمایش وجود ندارد",
      }}
    />,
  );
  expect(screen.getByRole("combobox", { name: "دسته‌بندی" })).toHaveValue(
    "کالای دیجیتال",
  );
  expect(screen.getByRole("combobox", { name: "برچسب" })).toHaveValue(
    "راهنمای خرید",
  );
  expect(
    screen.getByRole("link", { name: "پاک کردن فیلترها" }),
  ).toHaveAttribute("href", "/store/magazine");
});
