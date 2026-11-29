import "server-only";
import { normalizeIranianMobile } from "@/lib/domain/customer/phone";

export function getPreviewCustomerAuth(
  env: Readonly<Record<string, string | undefined>>,
) {
  if (env.RUN_PREVIEW_SEED !== "true") return null;

  const database = URL.parse(env.DATABASE_URL ?? "");
  const origin = URL.parse(env.STOREFRONT_ORIGIN ?? "");
  const secret = env.JWT_SECRET?.trim();
  const code = env.PREVIEW_CUSTOMER_OTP;
  const mobile = normalizeIranianMobile(env.PREVIEW_CUSTOMER_MOBILE ?? "");

  if (
    database?.protocol !== "postgresql:" ||
    database.hostname !== "preview-db" ||
    database.pathname !== "/originalpal_preview" ||
    database.username !== "preview" ||
    origin?.protocol !== "http:" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) ||
    !secret ||
    Buffer.byteLength(secret) < 32 ||
    !code ||
    !/^\d{6}$/.test(code) ||
    !mobile
  )
    return null;

  return { secret, code, mobile };
}
