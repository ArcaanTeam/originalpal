import { z } from "zod";
import "server-only";
import type {
  PaymentAttempt,
  PaymentGateway,
  PaymentRequest,
  VerifiedPayment,
} from "@/lib/application/port/payment";

const origin = "https://sandbox.zarinpal.com";
const sandboxAuthority = z.string().regex(/^S[a-zA-Z0-9]{35}$/);
const envelope = z.object({
  data: z
    .object({ code: z.number(), authority: z.unknown(), ref_id: z.unknown() })
    .partial()
    .optional(),
  errors: z.unknown().optional(),
});
const reference = z.union([
  z.number().int().positive(),
  z.string().regex(/^[1-9][0-9]{0,179}$/),
]);

function toRials(amountToman: string): number {
  const rials = Number(BigInt(amountToman) * BigInt(10));
  if (!Number.isSafeInteger(rials) || rials < 1000) {
    throw new Error("Order amount is outside the supported ZarinPal range");
  }
  return rials;
}

export class ZarinpalSandboxGateway implements PaymentGateway {
  readonly provider = "zarinpal-sandbox";

  constructor(
    private readonly merchantId: string,
    private readonly callbackUrl: string,
    private readonly fetchPayment: typeof fetch = fetch,
  ) {}

  async start({
    orderId,
    amountToman,
  }: PaymentRequest): Promise<{ authority: string }> {
    const data = await this.post("request", {
      amount: toRials(amountToman),
      callback_url: this.callbackUrl,
      description: `Original Pal order ${orderId}`,
    });
    const authority = sandboxAuthority.safeParse(data?.authority);
    if (data?.code !== 100 || !authority.success) {
      throw new Error("ZarinPal did not issue a sandbox payment authority");
    }
    return { authority: authority.data };
  }

  redirectUrl(authority: string): string {
    return `${origin}/pg/StartPay/${sandboxAuthority.parse(authority)}`;
  }

  async verify(
    authority: string,
    attempt: PaymentAttempt,
  ): Promise<VerifiedPayment | null> {
    if (
      attempt.provider !== this.provider ||
      authority !== attempt.authority ||
      !sandboxAuthority.safeParse(authority).success
    ) {
      return null;
    }
    const data = await this.post("verify", {
      authority,
      amount: toRials(attempt.amountToman),
    });
    if (data === null) return null;
    if (data?.code !== 100 && data?.code !== 101) {
      throw new Error("Unexpected ZarinPal verification response");
    }
    const verifiedReference = reference.safeParse(data.ref_id);
    if (!verifiedReference.success) {
      throw new Error("ZarinPal did not return a valid payment reference");
    }
    return {
      orderId: attempt.orderId,
      provider: this.provider,
      amountToman: attempt.amountToman,
      reference: String(verifiedReference.data),
    };
  }

  private async post(
    operation: "request" | "verify",
    payload: Record<string, string | number>,
  ) {
    const response = await this.fetchPayment(
      `${origin}/pg/v4/payment/${operation}.json`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ merchant_id: this.merchantId, ...payload }),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (response.status >= 500) throw new Error("ZarinPal is unavailable");
    const { data, errors } = envelope.parse(await response.json());
    const rejection = z.object({ code: z.literal(-51) }).safeParse(errors);
    if (operation === "verify" && rejection.success) return null;
    if (!response.ok) throw new Error("ZarinPal rejected the payment request");
    return data;
  }
}
