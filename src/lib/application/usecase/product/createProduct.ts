import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { ProductRepository } from "@/lib/application/port/product";
import {
  createProduct as makeProduct,
  type CreateProductInput,
} from "@/lib/domain/entity/product";

export interface CreateProductDeps {
  productRepository: ProductRepository;
  idGenerator: () => string;
  now: () => Date;
}

export type CreateProductCommand = Omit<
  CreateProductInput,
  "id" | "createdAt"
>;

export function createProductUseCase(deps: CreateProductDeps) {
  return async function execute(input: CreateProductCommand) {
    const normalizedSlug = input.slug.trim().toLowerCase();
    const normalizedSku = input.sku.trim().toUpperCase();
    const existingSku = await deps.productRepository.findBySku(normalizedSku);
    if (existingSku) {
      throw conflict("product_sku_taken", "product SKU already exists");
    }
    const existing = await deps.productRepository.findBySlug(normalizedSlug);
    if (existing) {
      throw conflict("product_slug_taken", "product slug already exists");
    }

    const product = makeProduct({
      ...input,
      sku: normalizedSku,
      slug: normalizedSlug,
      id: deps.idGenerator(),
      createdAt: deps.now(),
    });
    return deps.productRepository.save(product);
  };
}

export function listProductsUseCase(deps: {
  productRepository: ProductRepository;
}) {
  return async function execute(input: { includeDrafts?: boolean } = {}) {
    return input.includeDrafts
      ? deps.productRepository.listAll()
      : deps.productRepository.listPublished();
  };
}

export function getProductBySlugUseCase(deps: {
  productRepository: ProductRepository;
}) {
  return async function execute(slug: string) {
    const product = await deps.productRepository.findBySlug(slug);
    if (!product || product.status !== "Published") {
      throw notFound("product_not_found", "product not found");
    }
    return product;
  };
}
