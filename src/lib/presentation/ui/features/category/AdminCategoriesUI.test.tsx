import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminCategoriesUI from "./AdminCategoriesUI";

vi.mock("@/lib/presentation/ui/components/ui/reference-select", () => ({
  ReferenceSelect: ({ name }: { name: string }) => (
    <input type="hidden" name={name} value={name} />
  ),
}));
it("requires confirmation only when detaching the selected product", () => {
  const assign = vi.fn();
  const confirm = vi
    .spyOn(window, "confirm")
    .mockReturnValueOnce(false)
    .mockReturnValueOnce(true);
  const t = getDictionary().category;
  render(
    <AdminCategoriesUI
      translations={t}
      categories={[{ id: "categoryId", label: "هدفون" }]}
      products={[{ id: "productId", label: "مدل ۵۸" }]}
      assignments={{}}
      isSaving={false}
      onDelete={vi.fn()}
      onCreate={vi.fn()}
      onAssignment={assign}
    />,
  );
  const remove = screen.getByRole("button", { name: t.remove });
  fireEvent.click(remove);
  expect(assign).not.toHaveBeenCalled();
  expect(confirm).toHaveBeenCalledWith(expect.stringContaining("مدل ۵۸"));
  fireEvent.click(remove);
  expect(assign).toHaveBeenCalledWith({
    categoryId: "categoryId",
    productId: "productId",
    assigned: false,
  });
  fireEvent.click(screen.getByRole("button", { name: t.assign }));
  expect(confirm).toHaveBeenCalledTimes(2);
  confirm.mockRestore();
});
