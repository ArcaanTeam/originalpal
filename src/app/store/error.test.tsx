import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreError from "./error";

it("gives shoppers retry, home, and support actions without displaying error internals", () => {
  const retry = vi.fn();
  render(
    <StoreError error={new Error("internal database details")} retry={retry} />,
  );

  expect(
    screen.getByRole("heading", { name: "خطایی در فروشگاه رخ داد" }),
  ).toBeVisible();
  expect(
    screen.getByRole("link", { name: "بازگشت به فروشگاه" }),
  ).toHaveAttribute("href", "/store");
  expect(
    screen.getByRole("link", { name: "تماس با پشتیبانی" }),
  ).toHaveAttribute("href", "/store/contact");
  expect(screen.queryByText("internal database details")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "تلاش دوباره" }));
  expect(retry).toHaveBeenCalledOnce();
});
