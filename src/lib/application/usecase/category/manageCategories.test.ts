import { expect, it, vi } from "vitest";
import {
  createCategoryUseCase,
  updateCategoryUseCase,
} from "./manageCategories";

it("creates a child with a normalized slug and its parent's materialized path", async () => {
  const save = vi.fn();
  const findById = vi.fn().mockResolvedValue({ id: "root", path: "root" });
  const execute = createCategoryUseCase({ findById, save }, () => "child");
  await execute({ name: "  گوشی  ", slug: " Phones ", parentId: "root" });
  expect(save).toHaveBeenCalledWith({
    id: "child",
    name: "گوشی",
    slug: "phones",
    parentId: "root",
    path: "root/child",
  });
});

it("rejects an unknown parent before saving", async () => {
  const save = vi.fn();
  const execute = createCategoryUseCase(
    { findById: vi.fn().mockResolvedValue(null), save },
    () => "child",
  );
  await expect(
    execute({ name: "گوشی", slug: "phones", parentId: "missing" }),
  ).rejects.toMatchObject({ reasonCode: "category_parent_not_found" });
  expect(save).not.toHaveBeenCalled();
});

it("rejects moving a category beneath one of its own descendants", async () => {
  const root = {
    id: "root",
    name: "Root",
    slug: "root",
    parentId: null,
    path: "root",
  };
  const child = {
    id: "child",
    name: "Child",
    slug: "child",
    parentId: "root",
    path: "root/child",
  };
  const update = vi.fn();
  const findById = vi
    .fn()
    .mockResolvedValueOnce(root)
    .mockResolvedValueOnce(child);
  const execute = updateCategoryUseCase({
    findById,
    getSubtreeHeight: vi.fn(),
    update,
  });
  await expect(
    execute({ id: "root", name: "Root", slug: "root", parentId: "child" }),
  ).rejects.toMatchObject({ reasonCode: "category_cycle" });
  expect(update).not.toHaveBeenCalled();
});

it("prevents a move that would place a descendant past the depth limit", async () => {
  const root = {
    id: "root",
    name: "Root",
    slug: "root",
    parentId: null,
    path: "root",
  };
  const parent = {
    id: "new",
    name: "Other",
    slug: "other",
    parentId: "g",
    path: "a/b/c/d/e/f/g/new",
  };
  const update = vi.fn();
  const findById = vi
    .fn()
    .mockResolvedValueOnce(root)
    .mockResolvedValueOnce(parent);
  const execute = updateCategoryUseCase({
    findById,
    getSubtreeHeight: vi.fn().mockResolvedValue(2),
    update,
  });
  await expect(
    execute({ id: "root", name: "Root", slug: "root", parentId: "new" }),
  ).rejects.toThrow("depth");
  expect(update).not.toHaveBeenCalled();
});

it("passes the previous path when moving a category", async () => {
  const root = {
    id: "child",
    name: "Child",
    slug: "child",
    parentId: "old",
    path: "old/child",
  };
  const parent = {
    id: "new",
    name: "Other",
    slug: "other",
    parentId: null,
    path: "new",
  };
  const update = vi.fn();
  const findById = vi
    .fn()
    .mockResolvedValueOnce(root)
    .mockResolvedValueOnce(parent);
  const execute = updateCategoryUseCase({
    findById,
    getSubtreeHeight: vi.fn().mockResolvedValue(2),
    update,
  });
  await execute({
    id: "child",
    name: " Renamed ",
    slug: " Renamed ",
    parentId: "new",
  });
  expect(update).toHaveBeenCalledWith(
    {
      id: "child",
      name: "Renamed",
      slug: "renamed",
      parentId: "new",
      path: "new/child",
    },
    root.path,
  );
});
