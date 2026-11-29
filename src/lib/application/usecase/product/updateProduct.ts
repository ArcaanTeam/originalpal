import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { ProductRepository } from "@/lib/application/port/product";
import { createProduct } from "@/lib/domain/entity/product";
import type { CreateProductCommand } from "./createProduct";

export type UpdateProductCommand = CreateProductCommand & {
  status: NonNullable<CreateProductCommand["status"]>;
} & {
  id: string;
  expectedUpdatedAt: Date;
};

export function getAdminProductUseCase(repository: ProductRepository) {
  return async (id: string) => {
    const product = await repository.findById(id);
    if (!product) throw notFound("product_not_found", "product not found");
    return product;
  };
}

export function updateProductUseCase({
  productRepository,
  now,
}: {
  productRepository: ProductRepository;
  now: () => Date;
}) {
  const getProduct = getAdminProductUseCase(productRepository);

  return async function execute(input: UpdateProductCommand) {
    const current = await getProduct(input.id);
    const version = current.updatedAt.getTime();
    if (version !== input.expectedUpdatedAt.getTime()) {
      throw conflict(
        "product_changed",
        "product was updated by another editor",
      );
    }

    const updated = createProduct({
      ...input,
      image: input.image === undefined ? current.image : input.image,
      createdAt: current.createdAt,
    });
    updated.updatedAt = new Date(Math.max(now().getTime(), version + 1));

    const saved = await productRepository.update(updated, current.updatedAt);
    if (!saved) {
      throw conflict(
        "product_changed",
        "product was updated by another editor",
      );
    }
    return saved;
  };
}
