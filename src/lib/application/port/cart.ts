import type { CartLineInput } from "@/lib/domain/cart/quote";

export interface CartRepository {
  listLines(cartId: string, now: Date): Promise<CartLineInput[]>;
  lockActiveCart(cartId: string, now: Date): Promise<boolean>;
  create(cartId: string, expiresAt: Date): Promise<void>;
  findVariant(variantId: string): Promise<{ available: number } | null>;
  setQuantity(
    cartId: string,
    variantId: string,
    quantity: number,
  ): Promise<void>;
}

export type CartTransaction = <T>(
  operation: (repository: CartRepository) => Promise<T>,
) => Promise<T>;
