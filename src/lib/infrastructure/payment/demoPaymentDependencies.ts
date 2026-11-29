import "server-only";
import { approveDemoPaymentUseCase } from "@/lib/application/usecase/payment/approveDemoPayment";
import { confirmPaymentUseCase } from "@/lib/application/usecase/payment/confirmPayment";
import { startPaymentUseCase } from "@/lib/application/usecase/payment/startPayment";
import { applyVerifiedPayment } from "@/lib/infrastructure/container";
import { isGuestOrderSubmissionEnabled } from "@/lib/infrastructure/env";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleOrderRepository } from "@/lib/infrastructure/persistence/order/drizzleOrderRepository";
import { DrizzlePaymentAttemptRepository } from "@/lib/infrastructure/persistence/payment/drizzlePaymentAttemptRepository";
import { FakePaymentGateway } from "./fakePaymentGateway";

const gateway = new FakePaymentGateway();

export function isDemoPaymentEnabled() {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.ENABLE_DEMO_PAYMENTS === "true" &&
    isGuestOrderSubmissionEnabled()
  );
}

export function getDemoPaymentDependencies() {
  if (!isDemoPaymentEnabled()) return null;
  const db = getDb();
  const orders = new DrizzleOrderRepository(db);
  const attempts = new DrizzlePaymentAttemptRepository(db);
  const confirm = confirmPaymentUseCase(
    attempts,
    gateway,
    applyVerifiedPayment,
  );
  return {
    start: startPaymentUseCase(
      orders,
      { save: (attempt) => attempts.save(attempt) },
      gateway,
      () => new Date(),
    ),
    confirm: approveDemoPaymentUseCase(attempts, orders, gateway, confirm),
  };
}
