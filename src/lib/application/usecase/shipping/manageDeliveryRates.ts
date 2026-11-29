import "server-only";
import { invalidInput } from "@/lib/domain/errors";
import {
  normalizeDeliveryLocation,
  type DeliveryRate,
} from "@/lib/domain/shipping/rates";

export type DeliveryRateSettings = DeliveryRate & { active: boolean };

export function saveDeliveryRateUseCase(
  save: (rate: DeliveryRateSettings) => Promise<void>,
) {
  return async (input: DeliveryRateSettings) => {
    const province = normalizeDeliveryLocation(input.province) || null;
    const city = normalizeDeliveryLocation(input.city) || null;
    if (city && !province)
      throw invalidInput("a city rate requires its province");
    return save({
      ...input,
      province,
      city,
      method: input.method.trim().toLowerCase(),
      label: input.label.trim(),
    });
  };
}
