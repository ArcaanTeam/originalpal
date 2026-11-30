import { describe, expect, it } from "vitest";
import { storeLegacyDestination } from "./storeLegacyDestination";

describe("storefront links from the design route catalog", () => {
  it.each(["filters", "sort", "suggestions", "empty"])(
    "opens the real search for %s and keeps filters",
    (state) => {
      const result = storeLegacyDestination(["search", state], {
        q: "هدفون",
        brand: ["sony", "jbl"],
        sort: "price_asc",
      });
      const url = new URL(result!, "http://localhost");
      expect(url.pathname).toBe("/store/search");
      expect(url.searchParams.get("q")).toBe("هدفون");
      expect(url.searchParams.getAll("brand")).toEqual(["sony", "jbl"]);
      expect(url.searchParams.get("sort")).toBe("price_asc");
    },
  );

  it("opens the live cart and account flows", () => {
    expect(storeLegacyDestination(["cart", "empty"], {})).toBe("/store/cart");
    expect(storeLegacyDestination(["login", "verify"], {})).toBe(
      "/store/account/profile",
    );
  });

  it("only redirects order details with a valid ID", () => {
    const id = "764e1eb0-ad49-4a87-8f92-400000000004";
    expect(storeLegacyDestination(["account", "orders", id], {})).toBe(
      "/store/orders/" + id,
    );
    expect(storeLegacyDestination(["account", "orders", ".."], {})).toBeNull();
  });

  it("opens the review form for one valid product slug", () => {
    expect(
      storeLegacyDestination(["reviews", "write"], { product: "sony-wh" }),
    ).toBe("/store/product/sony-wh/review");
    expect(
      storeLegacyDestination(["reviews", "write"], {
        product: "//external.test",
      }),
    ).toBeNull();
    expect(storeLegacyDestination(["reviews", "write"], {})).toBeNull();
  });

  it("lets proper not-found handling take over for unspecified routes", () => {
    expect(storeLegacyDestination(["404"], {})).toBeNull();
    expect(storeLegacyDestination(["arbitrary"], {})).toBeNull();
  });
});
