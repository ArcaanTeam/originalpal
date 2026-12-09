export const MAX_CART_QUANTITY = 99;
export const MAX_CART_LINES = 50;

export interface CartLineInput {
  variantId: string;
  quantity: number;
  product: {
    name: string;
    id?: string;
    sku?: string;
    optionLabel?: string | null;
    slug: string;
    priceToman: number;
    listPriceToman?: number;
  } | null;
  available: number;
}

export function quoteCart(lines: CartLineInput[]) {
  let subtotal = BigInt(0);
  const quoted = lines.map(({ variantId, quantity, product, available }) => {
    const status = !product
      ? "unavailable"
      : available < quantity
        ? "insufficient_stock"
        : "available";
    const lineTotal =
      product && status === "available"
        ? BigInt(product.priceToman) * BigInt(quantity)
        : null;
    if (lineTotal !== null) subtotal += lineTotal;
    return {
      variantId,
      quantity,
      product,
      status,
      lineTotalToman: lineTotal?.toString() ?? null,
    };
  });
  return {
    lines: quoted,
    subtotalToman: subtotal.toString(),
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
  };
}
