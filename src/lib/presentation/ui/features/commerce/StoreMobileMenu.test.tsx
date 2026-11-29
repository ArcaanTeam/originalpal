// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreMobileMenu from "./StoreMobileMenu";

it("opens the mobile navigation and closes it when a destination is selected", () => {
  render(
    <StoreMobileMenu
      label="منو"
      links={[{ href: "#categories", label: "دسته‌بندی‌ها" }]}
    />,
  );
  const toggle = screen.getByRole("button", { name: "منو" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(screen.getByRole("link", { name: "دسته‌بندی‌ها" }));
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});
