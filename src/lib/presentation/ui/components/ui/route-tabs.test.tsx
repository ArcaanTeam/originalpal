import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { RouteTabs } from "./route-tabs";

it("marks the current route and keeps other sections directly navigable", () => {
  render(
    <RouteTabs
      label="Product sections"
      active="seo"
      items={[
        { id: "edit", href: "/products/sample/edit", label: "Details" },
        { id: "seo", href: "/products/sample/seo", label: "SEO" },
      ]}
    />,
  );
  expect(
    screen.getByRole("navigation", { name: "Product sections" }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "SEO" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute(
    "href",
    "/products/sample/edit",
  );
});
