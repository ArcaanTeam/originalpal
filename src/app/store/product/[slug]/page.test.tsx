import { beforeEach, describe, expect, it, vi } from "vitest";
import { notFound as missing } from "@/lib/application/errors";
import { getProductBySlug } from "@/lib/infrastructure/container";
import { readProductSeo } from "@/lib/infrastructure/persistence/product/productSeoRepository";
import { generateMetadata } from "./page";

vi.mock("@/lib/infrastructure/container", () => ({
  getProductBySlug: vi.fn(),
}));
vi.mock(
  "@/lib/infrastructure/persistence/product/productSeoRepository",
  () => ({ readProductSeo: vi.fn() }),
);
vi.mock("@/lib/infrastructure/persistence/product/readProductGallery", () => ({
  readProductGallery: async () => [],
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

const params = Promise.resolve({ slug: "PHONE-A55" });

describe("store product metadata", () => {
  beforeEach(() => vi.resetAllMocks());

  it("uses the published product and its canonical slug", async () => {
    vi.mocked(getProductBySlug).mockResolvedValue({
      id: "product-1",
      slug: "phone-a55",
      sku: "A55",
      name: "Galaxy A55",
      description: "  A  compact\n phone.  ",
      priceToman: 2000,
      status: "Published",
      createdAt: new Date(0),
      updatedAt: new Date(0),
    });
    vi.mocked(readProductSeo).mockResolvedValueOnce(null);
    expect(await generateMetadata({ params })).toMatchObject({
      title: "Galaxy A55",
      description: "A compact phone.",
      alternates: { canonical: "/store/product/phone-a55" },
      openGraph: { title: "Galaxy A55", description: "A compact phone." },
    });
    vi.mocked(readProductSeo).mockResolvedValueOnce({
      productId: "product-1",
      title: "Search title",
      description: "Search summary",
      noindex: true,
      updatedAt: new Date(0),
    });
    expect(await generateMetadata({ params })).toMatchObject({
      title: "Search title",
      description: "Search summary",
      robots: { index: false, follow: true },
      openGraph: { title: "Search title", description: "Search summary" },
    });
  });

  it("renders the not-found boundary for unpublished or missing products", async () => {
    vi.mocked(getProductBySlug).mockRejectedValue(
      missing("product_not_found", "product not found"),
    );
    await expect(generateMetadata({ params })).rejects.toThrow(
      "NEXT_NOT_FOUND",
    );
  });
});
