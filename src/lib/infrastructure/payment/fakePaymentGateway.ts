import { randomUUID } from "node:crypto";
import type {
  PaymentGateway,
  PaymentRequest,
  VerifiedPayment,
} from "@/lib/application/port/payment";

export class FakePaymentGateway implements PaymentGateway {
  readonly provider = "fake";
  private readonly attempts = new Map<string, VerifiedPayment>();
  private readonly approved = new Set<string>();

  async start(request: PaymentRequest): Promise<{ authority: string }> {
    const authority = randomUUID();
    this.attempts.set(authority, {
      ...request,
      provider: this.provider,
      reference: authority,
    });
    return { authority };
  }

  approve(authority: string): void {
    if (this.attempts.has(authority)) {
      this.approved.add(authority);
    }
  }

  async verify(authority: string): Promise<VerifiedPayment | null> {
    const attempt = this.attempts.get(authority);
    return attempt && this.approved.has(authority) ? { ...attempt } : null;
  }
}
