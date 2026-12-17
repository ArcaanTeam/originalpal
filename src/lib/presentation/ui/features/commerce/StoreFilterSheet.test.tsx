import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreFilterSheet from "./StoreFilterSheet";

it("opens from the first press and restores focus on close", async () => {
  render(
    <StoreFilterSheet title="Filters" closeLabel="Close" icon={<span />}>
      <input aria-label="price" />
    </StoreFilterSheet>,
  );
  const trigger = screen.getByRole("button", { name: "Filters" });
  fireEvent.click(trigger);
  expect(
    await screen.findByRole("dialog", { name: "Filters" }, { timeout: 4000 }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(trigger).toHaveFocus();
});
