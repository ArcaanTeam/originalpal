import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreDealsPage from "./StoreDealsPage";

const { list } = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("next/server", () => ({ connection: async () => {} }));
vi.mock("@/lib/infrastructure/container", () => ({
  listStoreCatalogPage: list,
  listCategories: async () => [
    { slug: "headphones", name: "هدفون و هندزفری", path: "digital/headphones" },
  ],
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

it("scopes offers to a real category and retains it in pagination", async () => {
  list.mockResolvedValue({ items: [], page: 1, pageCount: 2 });
  render(
    await StoreDealsPage({
      searchParams: Promise.resolve({ category: "headphones", stock: "1" }),
    }),
  );
  expect(list).toHaveBeenLastCalledWith(
    expect.objectContaining({
      dealsOnly: true,
      categoryPath: "digital/headphones",
      stockOnly: true,
    }),
  );
  expect(screen.getByRole("link", { name: "هدفون و هندزفری" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("link", { name: "صفحه بعد" })).toHaveAttribute(
    "href",
    "/store/deals?stock=1&category=headphones&page=2",
  );
});

it("shows a countdown for the next scheduled expiration in the result set", async () => {
  list.mockResolvedValue({
    items: [{ product: { id: "offer" }, priceToman: 90, available: true }],
    page: 1,
    pageCount: 1,
    nextDeal: {
      endsAt: new Date(Date.now() + 3_600_000),
      remainingMs: 3_600_000,
    },
  });
  render(await StoreDealsPage({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("timer")).toBeVisible();
  expect(screen.getByRole("timer")).toHaveAccessibleName(
    "زمان باقی‌مانده تا پایان نزدیک‌ترین تخفیف",
  );
});
