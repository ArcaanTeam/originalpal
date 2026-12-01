import type { Product } from "@/lib/domain/entity/product";

export interface StoreSpecificationFilter {
  key: string;
  values: readonly string[];
}

export interface StoreCatalogQuery {
  term: string;
  dealsOnly?: boolean;
  bestSellersOnly?: boolean;
  categoryPath?: string;
  stockOnly: boolean;
  brands?: readonly string[];
  specifications?: readonly StoreSpecificationFilter[];
  maxPrice?: number;
  sort: "default" | "price-asc" | "price-desc" | "best-selling";
  page: number;
  pageSize: number;
}

export interface StoreCatalogPageResult {
  items: { product: Product; priceToman: number; available: boolean }[];
  page: number;
  pageCount: number;
  total: number;
  nextDeal?: { endsAt: Date; remainingMs: number };
}
