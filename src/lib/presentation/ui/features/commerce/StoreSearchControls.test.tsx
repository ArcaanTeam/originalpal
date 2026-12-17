import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { parseStoreSearchOptions } from "@/lib/presentation/http/product/storeCatalogQuery";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreSearchControls from "./StoreSearchControls";

it("keeps the search facets in the mobile sort form and resets pagination", async () => {
  const labels = getDictionary().store;
  render(
    <StoreSearchControls
      mobile
      action="/store/search"
      options={parseStoreSearchOptions({
        q: "هدفون",
        page: "3",
        brand: ["sony", "soundcore"],
        stock: "1",
      })}
      brands={[]}
      specifications={[]}
      translations={labels}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: labels.sort }));
  const dialog = await screen.findByRole(
    "dialog",
    { name: labels.sort },
    { timeout: 4000 },
  );
  const sort = within(dialog).getByRole("combobox");
  fireEvent.change(sort, { target: { value: "price-asc" } });
  const form = sort.closest("form")!;
  expect(form.getAttribute("action")).toBe("/store/search");
  expect([...new FormData(form)]).toEqual([
    ["q", "هدفون"],
    ["stock", "1"],
    ["brand", "sony"],
    ["brand", "soundcore"],
    ["sort", "price-asc"],
  ]);
});
