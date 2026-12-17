import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import StoreLink from "./StoreLink";

vi.mock("next/link", () => ({
  default: ({ prefetch, ...props }: { prefetch?: boolean | null }) => (
    <a {...props} data-prefetch={String(prefetch)} />
  ),
}));
it("waits for navigation intent and respects explicitly disabled prefetch", () => {
  render(
    <>
      <StoreLink href="/store/products">products</StoreLink>
      <StoreLink href="/store/cart" prefetch={false}>
        cart
      </StoreLink>
    </>,
  );
  const [products, cart] = screen.getAllByRole("link");
  expect(products).toHaveAttribute("data-prefetch", "false");
  fireEvent.focus(products);
  expect(products).toHaveAttribute("data-prefetch", "null");
  fireEvent.mouseEnter(cart);
  expect(cart).toHaveAttribute("data-prefetch", "false");
});
