import { getServerEnv } from "@/lib/infrastructure/env";
import {
  getZarinpalSandboxConfig,
  getZarinpalSandboxDependencies,
} from "@/lib/infrastructure/payment/zarinpalSandboxDependencies";
import { handleOrderExpiry } from "@/lib/presentation/http/order/expiryJob";

export function POST(request: Request) {
  const secret = getZarinpalSandboxConfig()
    ? getServerEnv().ORDER_EXPIRY_TOKEN
    : undefined;
  return handleOrderExpiry(request, secret, async () => {
    const dependencies = getZarinpalSandboxDependencies();
    if (!dependencies) throw new Error("Sandbox payments are disabled");
    return dependencies.reconcile();
  });
}
