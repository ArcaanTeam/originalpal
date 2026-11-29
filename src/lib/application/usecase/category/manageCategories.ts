import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { CategoryRepository } from "@/lib/application/port/category";
import type { ProductRepository } from "@/lib/application/port/product";
import {
  createCategory,
  MAX_CATEGORY_DEPTH,
} from "@/lib/domain/entity/category";
import { invalidInput } from "@/lib/domain/errors";

export function createCategoryUseCase(
  repository: Pick<CategoryRepository, "findById" | "save">,
  generateId: () => string,
) {
  return async (input: {
    name: string;
    slug: string;
    parentId?: string | null;
  }) => {
    const parent = input.parentId
      ? await repository.findById(input.parentId)
      : null;
    if (input.parentId && !parent) {
      throw notFound("category_parent_not_found", "parent category not found");
    }
    return repository.save(createCategory(generateId(), input, parent));
  };
}

export function updateCategoryUseCase(
  repository: Pick<
    CategoryRepository,
    "findById" | "getSubtreeHeight" | "update"
  >,
) {
  return async (input: {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
  }) => {
    const current = await repository.findById(input.id);
    if (!current) throw notFound("category_not_found", "category not found");

    const parent = input.parentId
      ? await repository.findById(input.parentId)
      : null;
    if (input.parentId && !parent) {
      throw notFound("category_parent_not_found", "parent category not found");
    }
    if (
      parent &&
      (parent.path === current.path ||
        parent.path.startsWith(`${current.path}/`))
    ) {
      throw conflict(
        "category_cycle",
        "category cannot be moved beneath itself or its descendants",
      );
    }

    const updated = createCategory(current.id, input, parent);
    if (updated.path !== current.path) {
      const height = await repository.getSubtreeHeight(current.path);
      if (updated.path.split("/").length + height - 1 > MAX_CATEGORY_DEPTH) {
        throw invalidInput("category subtree exceeds maximum depth");
      }
    }

    return repository.update(updated, current.path);
  };
}

export function setCategoryAssignmentUseCase(
  categories: Pick<CategoryRepository, "findById" | "setAssignment">,
  products: Pick<ProductRepository, "findById">,
) {
  return async (input: {
    categoryId: string;
    productId: string;
    assigned: boolean;
  }) => {
    const [category, product] = await Promise.all([
      categories.findById(input.categoryId),
      products.findById(input.productId),
    ]);
    if (!category) throw notFound("category_not_found", "category not found");
    if (!product) throw notFound("product_not_found", "product not found");
    await categories.setAssignment(
      input.categoryId,
      input.productId,
      input.assigned,
    );
  };
}

export function getStoreCategoryUseCase(
  repository: Pick<CategoryRepository, "findBySlug" | "listPublishedProducts">,
) {
  return async (slug: string) => {
    const category = await repository.findBySlug(slug.trim().toLowerCase());
    if (!category) throw notFound("category_not_found", "category not found");
    return {
      category,
      products: await repository.listPublishedProducts(category),
    };
  };
}
