import { setTimeout as delay } from "node:timers/promises";

const token = process.env.ORDER_EXPIRY_TOKEN?.trim();
if (!token || token.length < 32) {
  console.error("ORDER_EXPIRY_TOKEN must contain at least 32 characters.");
  process.exit(1);
}

const appUrl = process.env.ORDER_EXPIRY_APP_URL ?? "http://app:3000";
const endpoint = new URL("/api/internal/orders/expire", appUrl);
const optionalJobs = [
  [
    "Payment reconciliation",
    new URL("/api/internal/payments/reconcile", appUrl),
  ],
  ["Receipt delivery", new URL("/api/internal/notifications/receipts", appUrl)],
];
const options = () => ({
  method: "POST",
  headers: { Authorization: `Bearer ${token}` },
  redirect: "error",
  signal: AbortSignal.timeout(25_000),
});

for (;;) {
  try {
    const response = await fetch(endpoint, options());
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      console.error(
        "Order expiry failed",
        response.status,
        result?.failed ?? 0,
      );
    } else if (result?.released > 0) {
      console.info("Expired orders released:", result.released);
    }
  } catch (error) {
    console.error(
      "Order expiry request failed:",
      error instanceof Error ? error.name : "unknown",
    );
  }
  await Promise.all(
    optionalJobs.map(async ([label, url]) => {
      try {
        const response = await fetch(url, options());
        if (!response.ok && response.status !== 404) {
          console.error(`${label} failed`, response.status);
        }
      } catch (error) {
        console.error(
          `${label} request failed:`,
          error instanceof Error ? error.name : "unknown",
        );
      }
    }),
  );
  await delay(60_000);
}
