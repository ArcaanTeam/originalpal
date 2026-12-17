import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import AdminFormBoundary from "./AdminFormBoundary";

it("prevents implicit Enter saves while keeping multiline and button keyboard interaction", () => {
  render(
    <AdminFormBoundary>
      <form>
        <input aria-label="name" />
        <textarea aria-label="notes" />
        <button>save</button>
      </form>
    </AdminFormBoundary>,
  );
  const enter = (node: HTMLElement) =>
    fireEvent.keyDown(node, { key: "Enter" });
  expect(enter(screen.getByLabelText("name"))).toBe(false);
  expect(enter(screen.getByLabelText("notes"))).toBe(true);
  expect(enter(screen.getByRole("button"))).toBe(true);
});
