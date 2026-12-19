import { z } from "zod";
import "server-only";

export async function sendOrderSms(mobile: string, message: string) {
  const endpoint = z
    .url({ protocol: /^https$/ })
    .safeParse(process.env.ORDER_SMS_URL);
  const token = process.env.ORDER_SMS_TOKEN?.trim();
  if (!endpoint.success || !token) return "unavailable";
  try {
    const response = await fetch(endpoint.data, {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ mobile, message }),
    });
    return response.ok ? "accepted" : "failed";
  } catch {
    return "failed";
  }
}
