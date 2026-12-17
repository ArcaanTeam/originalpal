import "server-only";
import type { Product } from "@/lib/domain/entity/product";

export interface ProductRepository {
  findById(id: string): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  findBySlug(slug: string): Promise<Product | null>;
  listPublished(latestLimit?: number): Promise<Product[]>;
  listAll(): Promise<Product[]>;
  save(product: Product): Promise<Product>;
  update(product: Product, expectedUpdatedAt: Date): Promise<Product | null>;
  deleteById(id: string): Promise<boolean>;
}
