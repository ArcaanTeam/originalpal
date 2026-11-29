import { z } from "zod";
import "server-only";
import { confirmPaymentUseCase } from "@/lib/application/usecase/payment/confirmPayment";
import { reconcilePaymentsUseCase } from "@/lib/application/usecase/payment/reconcilePayments";
import { startPaymentUseCase } from "@/lib/application/usecase/payment/startPayment";
import { applyVerifiedPayment } from "@/lib/infrastructure/container";
import {
  getServerEnv,
  isGuestOrderSubmissionEnabled,
} from "@/lib/infrastructure/env";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleOrderRepository } from "@/lib/infrastructure/persistence/order/drizzleOrderRepository";
import { DrizzlePaymentAttemptRepository } from "@/lib/infrastructure/persistence/payment/drizzlePaymentAttemptRepository";
import { ZarinpalSandboxGateway } from "./zarinpalSandboxGateway";

export function getZarinpalSandboxConfig() {
  const merchantId = z
    .uuid()
    .safeParse(process.env.ZARINPAL_SANDBOX_MERCHANT_ID?.trim());
  const origin = getServerEnv().STOREFRONT_ORIGIN;
  if (
    !merchantId.success ||
    !origin ||
    !origin.startsWith("https://") ||
    !isGuestOrderSubmissionEnabled()
  ) {
    return null;
  }
  return {
    merchantId: merchantId.data,
    callbackUrl: new URL("/api/store/checkout/payment/zarinpal/return", origin)
      .href,
  };
}

export function getZarinpalSandboxDependencies() {
  const config = getZarinpalSandboxConfig();
  if (!config) return null;

  const gateway = new ZarinpalSandboxGateway(
    config.merchantId,
    config.callbackUrl,
  );
  const db = getDb();
  const attempts = new DrizzlePaymentAttemptRepository(db);
  const orders = new DrizzleOrderRepository(db);
  const verifyAndSettle = confirmPaymentUseCase(
    attempts,
    gateway,
    applyVerifiedPayment,
  );
  const confirm = (authority: string) =>
    verifyAndSettle(gateway.provider, authority);
  const markResolved = (authority: string) =>
    attempts.markResolved(gateway.provider, authority, new Date());
  return {
    reconcile: reconcilePaymentsUseCase({
      claim: (now, limit) => attempts.claimDue(gateway.provider, now, limit),
      confirm,
      markResolved,
      now: () => new Date(),
      onFailure: (_authority, error) =>
        console.error(
          "ZarinPal reconciliation failed",
          error instanceof Error ? error.name : "unknown",
        ),
    }),
    start: startPaymentUseCase(orders, attempts, gateway, () => new Date()),
    redirectUrl: (authority: string) => gateway.redirectUrl(authority),
    findOrderId: async (authority: string) =>
      (await attempts.find(gateway.provider, authority))?.orderId ?? null,
    confirm: async (authority: string) => {
      const outcome = await confirm(authority);
      if (outcome !== null) await markResolved(authority);
      return outcome;
    },
  };
}
