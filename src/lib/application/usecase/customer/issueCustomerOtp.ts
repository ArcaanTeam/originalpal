import "server-only";
import { conflict, invalid } from "@/lib/application/errors";
import { normalizeIranianMobile } from "@/lib/domain/customer/phone";

export interface NewCustomerOtp {
  id: string;
  mobile: string;
  codeHash: string;
  expiresAt: Date;
  attemptsRemaining: number;
  createdAt: Date;
}

export const customerOtpIssueLimits = {
  cooldownMs: 60_000,
  windowMs: 60 * 60_000,
  maxPerWindow: 5,
} as const;

export function issueCustomerOtpUseCase(deps: {
  reserve(
    challenge: NewCustomerOtp,
    limits: typeof customerOtpIssueLimits,
  ): Promise<boolean>;
  send(mobile: string, code: string): Promise<void>;
  now(): Date;
  id(): string;
  generate(): string;
  digest(id: string, mobile: string, code: string): string;
}) {
  return async (phone: string) => {
    const mobile = normalizeIranianMobile(phone);
    if (!mobile)
      throw invalid("customer_mobile_invalid", "invalid customer mobile");

    const id = deps.id();
    const code = deps.generate();
    const now = deps.now();
    const expiresAt = new Date(now.getTime() + 5 * 60_000);
    const reserved = await deps.reserve(
      {
        id,
        mobile,
        expiresAt,
        codeHash: deps.digest(id, mobile, code),
        attemptsRemaining: 5,
        createdAt: now,
      },
      customerOtpIssueLimits,
    );
    if (!reserved)
      throw conflict("customer_otp_rate_limited", "request a new code later");

    await deps.send(mobile, code);
    return { id, expiresAt };
  };
}
