import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import CompareLink from "./CompareLink";

vi.mock("jotai", () => ({ useAtomValue: () => ["headphones"], atom: vi.fn() }));
vi.mock("@/lib/presentation/data/feature/compare/compareSelectionAtom", () => ({
  compareSelectionAtom: {},
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/store/products" }));

it("shows a floating comparison action when a product is selected", () => {
  render(<CompareLink floating />);
  expect(screen.getByRole("link", { name: /مقایسه محصولات/ })).toHaveClass(
    "fixed",
  );
});
