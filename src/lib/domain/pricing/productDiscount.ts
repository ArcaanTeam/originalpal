export interface UnitDiscount {
  mode: "fixed" | "percent";
  value: number;
  maxDiscountToman?: number | null;
}

export interface ScheduledUnitDiscount extends UnitDiscount {
  startsAt?: Date | null;
  endsAt?: Date | null;
}

export function applyUnitDiscount(price: number, rule: UnitDiscount): number {
  const base = BigInt(price);
  const value = BigInt(rule.value);
  const requested =
    rule.mode === "percent" ? (base * value) / BigInt(100) : value;
  const cap =
    rule.maxDiscountToman == null ? base : BigInt(rule.maxDiscountToman);
  const discount = requested < cap ? requested : cap;
  return Number(discount >= base ? BigInt(0) : base - discount);
}

export function discountedUnitPrice(
  price: number,
  rule: ScheduledUnitDiscount | undefined,
  now: Date,
): number {
  if (
    !rule ||
    (rule.startsAt && rule.startsAt > now) ||
    (rule.endsAt && rule.endsAt <= now)
  )
    return price;
  return applyUnitDiscount(price, rule);
}
