import { expect, it, vi } from "vitest";
import { searchSuggestionsHandler } from "./searchSuggestions";

it("skips short terms and limits public suggestions to names and slugs", async () => {
  const search = vi.fn().mockResolvedValue(
    Array.from({ length: 9 }, (_, index) => ({
      slug: `item-${index}`,
      name: `Item ${index}`,
      sku: "internal",
    })),
  );
  const short = await searchSuggestionsHandler(
    new Request("http://localhost/?q=a"),
    search,
  );
  expect(await short.json()).toEqual({ items: [] });
  expect(search).not.toHaveBeenCalled();

  const response = await searchSuggestionsHandler(
    new Request("http://localhost/?q=%20Anker%20"),
    search,
  );
  const { items } = await response.json();
  expect(items).toHaveLength(6);
  expect(items[0]).toEqual({ slug: "item-0", name: "Item 0" });
  expect(search).toHaveBeenCalledExactlyOnceWith("Anker", undefined);
});

it("passes the category slug when suggestions are requested within a category", async () => {
  const search = vi.fn().mockResolvedValue([]);
  await searchSuggestionsHandler(
    new Request("http://localhost/?q=anker&category=charging"),
    search,
  );
  expect(search).toHaveBeenCalledExactlyOnceWith("anker", "charging");
});
