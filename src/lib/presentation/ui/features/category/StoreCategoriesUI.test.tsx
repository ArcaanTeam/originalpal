import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreCategoriesUI from "./StoreCategoriesUI";

it("links desktop shortcuts to groups and exposes deep catalog links in mobile disclosures", () => {
  render(
    <StoreCategoriesUI
      translations={{
        jump: "دسترسی سریع",
        browseGroup: "همه محصولات این دسته",
      }}
      categories={[
        {
          id: "digital",
          title: "کالای دیجیتال",
          href: "/store/category/digital",
          children: [
            {
              id: "audio",
              title: "صوتی",
              href: "/store/category/audio",
              children: [
                {
                  id: "headphones",
                  title: "هدفون",
                  href: "/store/category/headphones",
                  children: [],
                },
              ],
            },
          ],
        },
      ]}
    />,
  );
  const index = screen.getByRole("navigation", { name: "دسترسی سریع" });
  expect(
    within(index).getByRole("link", { name: "کالای دیجیتال" }),
  ).toHaveAttribute("href", "#category-digital");
  const group = document.getElementById("category-digital")!;
  expect(within(group).getByRole("link", { name: "هدفون" })).toHaveAttribute(
    "href",
    "/store/category/headphones",
  );
  const mobile = document.querySelector("details")!;
  expect(mobile.querySelector("summary")).toHaveTextContent("کالای دیجیتال");
  expect(
    within(mobile).getByRole("link", { name: "همه محصولات این دسته" }),
  ).toHaveAttribute("href", "/store/category/digital");
});
