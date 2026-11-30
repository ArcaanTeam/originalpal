import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreMagazineRailUI from "./StoreMagazineRailUI";

it("links published guides and hides the rail when there are none", () => {
  const translations = { title: "راهنماهای خرید", all: "همهٔ نوشته‌ها" };
  const { rerender } = render(
    <StoreMagazineRailUI articles={[]} translations={translations} />,
  );
  expect(screen.queryByRole("region")).toBeNull();
  rerender(
    <StoreMagazineRailUI
      articles={[
        {
          slug: "charger-guide",
          title: "راهنمای شارژر",
          excerpt: "انتخاب توان مناسب",
          author: "تحریریه",
          date: "۱۴۰۵/۰۹/۰۹",
        },
      ]}
      translations={translations}
    />,
  );
  const section = screen.getByRole("region", { name: translations.title });
  expect(
    within(section).getByRole("link", { name: "راهنمای شارژر" }),
  ).toHaveAttribute("href", "/store/magazine/charger-guide");
  expect(
    within(section).getByRole("link", { name: translations.all }),
  ).toHaveAttribute("href", "/store/magazine");
});
