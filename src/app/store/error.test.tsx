import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreError from "./error";

it("gives shoppers a retry and a link back without displaying error internals", () => {
  const retry = vi.fn();
  render(
    <StoreError error={new Error("internal database details")} retry={retry} />,
  );

  expect(
    screen.getByRole("heading", { name: "خطایی در فروشگاه رخ داد" }),
  ).toBeVisible();
  expect(screen.getByRole("link")).toHaveAttribute("href", "/store");
  expect(screen.queryByText("internal database details")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "تلاش دوباره" }));
  expect(retry).toHaveBeenCalledOnce();
});
