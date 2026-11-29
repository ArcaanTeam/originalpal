import { createHash, randomBytes } from "node:crypto";
import "server-only";

export function hashCustomerSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function mintCustomerSessionToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashCustomerSessionToken(token) };
}
