import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreBrandRailUI from "./StoreBrandRailUI";

it("links brands to a filtered catalog and omits an empty rail", () => {
  const { rerender } = render(<StoreBrandRailUI title="برندها" brands={[]} />);
  expect(screen.queryByRole("region")).toBeNull();
  rerender(
    <StoreBrandRailUI
      title="برندها"
      brands={[{ slug: "sony", name: "سونی" }]}
    />,
  );
  expect(screen.getByRole("link", { name: "سونی" })).toHaveAttribute(
    "href",
    "/store/products?brand=sony",
  );
});
