export interface DeliveryDestination {
  province: string;
  city: string;
}

export interface DeliveryRate {
  method: string;
  label: string;
  province: string | null;
  city: string | null;
  priceToman: number;
  freeAtToman: number | null;
  etaDays: number;
}

export function normalizeDeliveryLocation(location: string | null) {
  return (
    location
      ?.normalize("NFKC")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/[يى]/g, "ی")
      .replace(/ك/g, "ک") ?? null
  );
}

export function quoteDeliveryRates(
  rates: DeliveryRate[],
  destination: DeliveryDestination,
  subtotal: string,
) {
  const province = normalizeDeliveryLocation(destination.province);
  const city = normalizeDeliveryLocation(destination.city);
  const candidates = new Map<
    string,
    { priority: number; rate: DeliveryRate }
  >();
  for (const rate of rates) {
    if (rate.province && normalizeDeliveryLocation(rate.province) !== province)
      continue;
    if (rate.city && normalizeDeliveryLocation(rate.city) !== city) continue;
    const priority = rate.city ? 2 : rate.province ? 1 : 0;
    if ((candidates.get(rate.method)?.priority ?? -1) < priority) {
      candidates.set(rate.method, { priority, rate });
    }
  }

  return Array.from(candidates.values(), ({ rate }) => ({
    method: rate.method,
    label: rate.label,
    priceToman:
      rate.freeAtToman !== null && BigInt(subtotal) >= BigInt(rate.freeAtToman)
        ? "0"
        : String(rate.priceToman),
    etaDays: rate.etaDays,
  }));
}
