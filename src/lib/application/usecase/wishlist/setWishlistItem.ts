import "server-only";
import { notFound } from "@/lib/application/errors";

export function setWishlistItemUseCase(repository: {
  add(customerId: string, productId: string): Promise<boolean>;
  remove(customerId: string, productId: string): Promise<void>;
}) {
  return async (customerId: string, productId: string, saved: boolean) => {
    if (saved) {
      if (!(await repository.add(customerId, productId))) {
        throw notFound("product_not_found", "product not found");
      }
    } else {
      await repository.remove(customerId, productId);
    }
  };
}
