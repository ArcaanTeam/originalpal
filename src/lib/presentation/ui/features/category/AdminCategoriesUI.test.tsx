import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminCategoriesUI from "./AdminCategoriesUI";

vi.mock("@/lib/presentation/ui/components/ui/reference-select", () => ({
  ReferenceSelect: ({
    name,
    label,
    options,
    onChange,
  }: {
    name: string;
    label: string;
    options: { value: string; label: string }[];
    onChange?: (value: string) => void;
  }) => (
    <select
      aria-label={label}
      name={name}
      onChange={(event) => onChange?.(event.target.value)}
    >
      <option value="">انتخاب</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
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
      products={[
        { id: "productId", label: "مدل ۵۸" },
        { id: "other", label: "مدل دیگر" },
      ]}
      assignments={{ categoryId: ["مدل ۵۸"] }}
      assignedProductIds={{ categoryId: ["productId"] }}
      isSaving={false}
      onDelete={vi.fn()}
      onCreate={vi.fn()}
      onAssignment={assign}
    />,
  );
  fireEvent.change(screen.getByLabelText(t.category), {
    target: { value: "categoryId" },
  });
  expect(screen.queryByRole("option", { name: "مدل دیگر" })).toBeNull();
  fireEvent.change(screen.getByLabelText(t.product), {
    target: { value: "productId" },
  });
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
  fireEvent.click(screen.getByRole("button", { name: "افزودن محصول به دسته" }));
  fireEvent.change(screen.getByLabelText(t.product), {
    target: { value: "other" },
  });
  fireEvent.click(screen.getByRole("button", { name: t.assign }));
  expect(assign).toHaveBeenLastCalledWith({
    categoryId: "categoryId",
    productId: "other",
    assigned: true,
  });
  expect(confirm).toHaveBeenCalledTimes(2);
  confirm.mockRestore();
});
