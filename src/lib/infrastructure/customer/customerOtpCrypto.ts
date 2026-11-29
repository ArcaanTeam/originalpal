import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import "server-only";

export function createCustomerOtpCrypto(secret: string) {
  if (Buffer.byteLength(secret) < 32)
    throw new Error("Customer OTP secret is too short");

  const digest = (id: string, mobile: string, code: string) =>
    createHmac("sha256", secret)
      .update(JSON.stringify(["customer-otp", id, mobile, code]))
      .digest("hex");

  return {
    generate: () => String(randomInt(1_000_000)).padStart(6, "0"),
    digest,
    matches(id: string, mobile: string, code: string, hash: string): boolean {
      return (
        /^[a-f0-9]{64}$/.test(hash) &&
        timingSafeEqual(
          Buffer.from(digest(id, mobile, code), "hex"),
          Buffer.from(hash, "hex"),
        )
      );
    },
  };
}
