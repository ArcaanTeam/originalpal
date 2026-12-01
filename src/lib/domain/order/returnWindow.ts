export const returnWindowDays = 7;

export function earliestReturnableDelivery(now: Date) {
  return new Date(now.getTime() - returnWindowDays * 86_400_000);
}
