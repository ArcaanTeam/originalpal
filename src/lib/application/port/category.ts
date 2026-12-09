import type { Category } from "@/lib/domain/entity/category";
import type { Product } from "@/lib/domain/entity/product";

export interface CategoryRepository {
  findById(id: string): Promise<Category | null>;
  findBySlug(slug: string): Promise<Category | null>;
  list(): Promise<Category[]>;
  getSubtreeHeight(path: string): Promise<number>;
  update(category: Category, previousPath: string): Promise<Category>;
  delete(id: string): Promise<void>;
  save(category: Category): Promise<Category>;
  listAssignments(): Promise<{ categoryId: string; productId: string }[]>;
  setAssignment(
    categoryId: string,
    productId: string,
    assigned: boolean,
  ): Promise<void>;
  listPublishedProducts(category: Category): Promise<Product[]>;
}
