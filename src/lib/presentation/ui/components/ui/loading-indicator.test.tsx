import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LoadingIndicator } from "./loading-indicator";

it("exposes a named status with a centered decorative three-dot indicator", () => {
  render(<LoadingIndicator label="در حال بارگذاری برندها" />);
  const status = screen.getByRole("status", { name: "در حال بارگذاری برندها" });
  expect(status).toHaveClass("place-items-center");
  expect(status).toHaveTextContent("");
  const dots = status.querySelector("[data-loading-dots]");
  expect(dots).toHaveAttribute("aria-hidden", "true");
  expect(dots?.children).toHaveLength(3);
});
