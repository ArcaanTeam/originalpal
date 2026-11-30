import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreDealsPage from "./StoreDealsPage";

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/infrastructure/container", () => ({
  listStoreCatalogPage: list,
  listStoreBrandOptions: async () => [],
  listStoreSpecificationOptions: async () => [],
}));
vi.mock("./loadStoreProductCards", () => ({
  loadStoreCatalogCards: async () => [
    {
      slug: "offer",
      href: "/store/product/offer",
      name: "Discounted",
      description: "",
      priceLabel: "90",
      listPriceLabel: "100",
      availability: { available: true, label: "Available" },
    },
  ],
}));

it("queries active offers and renders their prices with deal pagination", async () => {
  list.mockResolvedValue({
    items: [{ product: { id: "offer" }, priceToman: 90, available: true }],
    page: 1,
    pageCount: 2,
  });
  render(
    await StoreDealsPage({ searchParams: Promise.resolve({ stock: "1" }) }),
  );
  expect(list).toHaveBeenCalledWith(
    expect.objectContaining({ dealsOnly: true, stockOnly: true, pageSize: 12 }),
  );
  expect(screen.getByRole("heading", { name: "Discounted" })).toBeVisible();
  expect(screen.getByRole("link", { name: "صفحه بعد" })).toHaveAttribute(
    "href",
    "/store/deals?stock=1&page=2",
  );
});
