import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import StoreSearchInput from "./StoreSearchInput";

afterEach(() => vi.unstubAllGlobals());

it("shows product links after typing and closes suggestions with Escape", async () => {
  const fetch = vi.fn().mockResolvedValue(
    Response.json({
      items: [{ slug: "charger", name: "Anker Nano" }],
    }),
  );
  vi.stubGlobal("fetch", fetch);
  render(
    <StoreSearchInput
      label="Search"
      suggestionsLabel="Suggestions"
      className=""
    />,
  );

  const input = screen.getByRole("searchbox", { name: "Search" });
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "Anker" } });

  expect(
    await screen.findByRole("link", { name: "Anker Nano" }),
  ).toHaveAttribute("href", "/store/product/charger");
  expect(fetch.mock.calls[0][0]).toBe(
    "/api/store/products/suggestions?q=Anker",
  );

  fireEvent.keyDown(input, { key: "Escape" });
  expect(screen.queryByRole("list", { name: "Suggestions" })).toBeNull();
  expect(input).toHaveValue("Anker");
});
