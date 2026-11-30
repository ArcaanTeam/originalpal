import { render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import RelatedProductsUI from "./RelatedProductsUI";

vi.mock("@/lib/presentation/ui/features/compare/CompareLink", () => ({
  default: () => null,
}));
vi.mock("@/lib/presentation/ui/features/compare/CompareToggle", () => ({
  default: () => null,
}));

it("shows ordered product links only when there are recommendations", () => {
  const translations = getDictionary().store;
  const { rerender } = render(
    <RelatedProductsUI products={[]} translations={translations} />,
  );
  expect(screen.queryByRole("region")).toBeNull();
  rerender(
    <RelatedProductsUI
      products={["second", "first"].map((slug) => ({
        slug,
        href: "/store/product/" + slug,
        name: slug,
        description: "",
        priceLabel: "۱۰۰ تومان",
        availability: { available: true, label: "موجود" },
      }))}
      translations={translations}
    />,
  );
  const section = screen.getByRole("region", { name: "محصولات مرتبط" });
  expect(
    within(section)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).toEqual(["/store/product/second", "/store/product/first"]);
});
