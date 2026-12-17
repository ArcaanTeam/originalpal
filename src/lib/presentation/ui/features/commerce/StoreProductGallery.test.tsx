import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import StoreProductGallery from "./StoreProductGallery";

it("keeps a single image simple and switches between labeled gallery photos", () => {
  const primary = { url: "/preview/front.webp", alt: "نمای روبه‌رو" };
  const detail = { url: "/preview/detail.webp", alt: "نمای دکمه‌ها" };
  const { rerender } = render(<StoreProductGallery images={[primary]} />);
  expect(screen.getByRole("img", { name: primary.alt })).toBeVisible();
  expect(screen.getByRole("img", { name: primary.alt })).toHaveAttribute(
    "fetchpriority",
    "high",
  );
  expect(screen.queryByRole("button")).toBeNull();

  rerender(<StoreProductGallery images={[primary, detail]} />);
  const button = screen.getByRole("button", { name: detail.alt });
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("img", { name: detail.alt })).toHaveAttribute(
    "src",
    detail.url,
  );
});

it("moves focus and selection through the RTL thumbnails with the keyboard", () => {
  const images = ["نمای روبه‌رو", "نمای دکمه‌ها", "نمای تاشده"].map(
    (alt, index) => ({ url: `/preview/${index}.webp`, alt }),
  );
  render(
    <div dir="rtl">
      <StoreProductGallery images={images} />
    </div>,
  );
  const buttons = screen.getAllByRole("button");
  buttons[0].focus();
  fireEvent.keyDown(buttons[0], { key: "ArrowLeft" });
  expect(buttons[1]).toHaveFocus();
  expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
  fireEvent.keyDown(buttons[1], { key: "End" });
  expect(buttons[2]).toHaveFocus();
  fireEvent.keyDown(buttons[2], { key: "ArrowLeft" });
  expect(buttons[0]).toHaveFocus();
  fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
  expect(buttons[2]).toHaveFocus();
  expect(screen.getByRole("img", { name: images[2].alt })).toBeVisible();
});
