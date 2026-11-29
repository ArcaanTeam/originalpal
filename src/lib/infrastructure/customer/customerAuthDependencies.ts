import { randomUUID } from "node:crypto";
import { z } from "zod";
import "server-only";
import { issueCustomerOtpUseCase } from "@/lib/application/usecase/customer/issueCustomerOtp";
import { signInCustomerUseCase } from "@/lib/application/usecase/customer/signInCustomer";
import { DrizzleCustomerOtpRepository } from "@/lib/infrastructure/persistence/customer/drizzleCustomerOtpRepository";
import { DrizzleCustomerSessions } from "@/lib/infrastructure/persistence/customer/drizzleCustomerSessions";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { createCustomerOtpCrypto } from "./customerOtpCrypto";
import {
  hashCustomerSessionToken,
  mintCustomerSessionToken,
} from "./customerSessionToken";

function getCustomerAuthConfig() {
  const endpoint = z
    .url({ protocol: /^https$/ })
    .safeParse(process.env.CUSTOMER_OTP_DELIVERY_URL);
  const secret = process.env.CUSTOMER_OTP_SECRET?.trim();
  const deliveryToken = process.env.CUSTOMER_OTP_DELIVERY_TOKEN?.trim();
  if (
    !secret ||
    Buffer.byteLength(secret) < 32 ||
    !endpoint.success ||
    !deliveryToken
  )
    return null;

  return { endpoint: endpoint.data, secret, deliveryToken };
}

export function isCustomerAuthEnabled() {
  return getCustomerAuthConfig() !== null;
}

export function getCustomerAuthDependencies() {
  const config = getCustomerAuthConfig();
  if (!config) return null;
  const { endpoint, secret, deliveryToken } = config;
  const crypto = createCustomerOtpCrypto(secret);
  const db = getDb();
  const sessions = new DrizzleCustomerSessions(db);
  return {
    issue: issueCustomerOtpUseCase({
      ...crypto,
      id: randomUUID,
      now: () => new Date(),
      reserve: (challenge, limits) =>
        db.transaction((tx) =>
          new DrizzleCustomerOtpRepository(tx).reserve(challenge, limits),
        ),
      send: async (mobile, code) => {
        const response = await fetch(endpoint, {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(10_000),
          headers: {
            Authorization: `Bearer ${deliveryToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ kind: "customer_otp", mobile, code }),
        });
        if (!response.ok) throw new Error("Customer OTP delivery rejected");
      },
    }),
    signIn: signInCustomerUseCase({
      transact: (operation) =>
        db.transaction((tx) => operation(new DrizzleCustomerOtpRepository(tx))),
      matches: crypto.matches,
      mint: mintCustomerSessionToken,
      now: () => new Date(),
    }),
    revoke: (token: string) => sessions.revoke(hashCustomerSessionToken(token)),
  };
}

export function readCustomerSession(token: string) {
  return new DrizzleCustomerSessions(getDb()).read(
    hashCustomerSessionToken(token),
    new Date(),
  );
}
