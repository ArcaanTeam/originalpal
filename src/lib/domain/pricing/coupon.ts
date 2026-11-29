interface CouponLine {
  productId: string;
  categoryIds: readonly string[];
  priceToman: number;
  quantity: number;
}

export interface CouponRule {
  type: "percent" | "fixed" | "free_shipping";
  value: number;
  active: boolean;
  productIds: readonly string[];
  categoryIds: readonly string[];
  minOrderToman: number;
  maxDiscountToman?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
}

export function quoteCoupon(
  rule: CouponRule,
  lines: readonly CouponLine[],
  shippingToman: string,
  now: Date,
) {
  if (
    !rule.active ||
    (rule.startsAt && rule.startsAt > now) ||
    (rule.endsAt && rule.endsAt <= now)
  )
    return null;

  const productIds = new Set(rule.productIds);
  const categoryIds = new Set(rule.categoryIds);
  const hasScope = productIds.size > 0 || categoryIds.size > 0;
  let subtotal = BigInt(0);
  let eligibleSubtotal = BigInt(0);
  let hasEligibleLine = false;

  for (const line of lines) {
    const total = BigInt(line.priceToman) * BigInt(line.quantity);
    subtotal += total;
    if (
      !hasScope ||
      productIds.has(line.productId) ||
      line.categoryIds.some((id) => categoryIds.has(id))
    ) {
      eligibleSubtotal += total;
      hasEligibleLine = true;
    }
  }
  if (!hasEligibleLine || subtotal < BigInt(rule.minOrderToman)) return null;

  const shipping = BigInt(shippingToman);
  const shippingCoupon = rule.type === "free_shipping";
  const ceiling = shippingCoupon ? shipping : eligibleSubtotal;
  const requested = shippingCoupon
    ? shipping
    : rule.type === "percent"
      ? (eligibleSubtotal * BigInt(rule.value)) / BigInt(100)
      : BigInt(rule.value);
  const cap =
    rule.maxDiscountToman == null ? ceiling : BigInt(rule.maxDiscountToman);
  const limit = cap < ceiling ? cap : ceiling;
  const discount = requested < limit ? requested : limit;
  return {
    itemsDiscountToman: (shippingCoupon ? BigInt(0) : discount).toString(),
    shippingDiscountToman: (shippingCoupon ? discount : BigInt(0)).toString(),
    payableToman: (subtotal + shipping - discount).toString(),
  };
}

export interface CouponCandidate extends CouponRule {
  id: string;
  code: string | null;
}

export function selectCoupon(
  candidates: readonly CouponCandidate[],
  code: string | undefined,
  lines: readonly CouponLine[],
  shippingToman: string,
  now: Date,
) {
  const normalized = code?.trim().toUpperCase() || null;
  let best:
    | (NonNullable<ReturnType<typeof quoteCoupon>> & { couponId: string })
    | null = null;
  let bestAmount = BigInt(0);

  for (const candidate of candidates) {
    if (candidate.code !== normalized) continue;
    const quote = quoteCoupon(candidate, lines, shippingToman, now);
    if (!quote) continue;
    const amount =
      BigInt(quote.itemsDiscountToman) + BigInt(quote.shippingDiscountToman);
    if (
      amount > bestAmount ||
      (best && amount === bestAmount && candidate.id < best.couponId)
    ) {
      best = { couponId: candidate.id, ...quote };
      bestAmount = amount;
    }
  }

  return best;
}
