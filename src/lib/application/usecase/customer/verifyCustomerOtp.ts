import "server-only";
import {
  normalizeDigits,
  normalizeIranianMobile,
} from "@/lib/domain/customer/phone";

export interface CustomerOtpVerificationRepository {
  lock(
    id: string,
    mobile: string,
  ): Promise<{
    codeHash: string;
    expiresAt: Date;
    attemptsRemaining: number;
  } | null>;
  consumeAttempt(id: string): Promise<void>;
  consumeChallenge(id: string): Promise<void>;
}

export function verifyCustomerOtpUseCase<
  Repository extends CustomerOtpVerificationRepository,
  Result,
>(
  transact: <T>(op: (repo: Repository) => Promise<T>) => Promise<T>,
  matches: (id: string, mobile: string, code: string, hash: string) => boolean,
  now: () => Date,
  onVerified: (
    repository: Repository,
    mobile: string,
    verifiedAt: Date,
  ) => Promise<Result>,
) {
  return async (
    id: string,
    phone: string,
    submittedCode: string,
  ): Promise<Result | null> => {
    const mobile = normalizeIranianMobile(phone);
    const code = normalizeDigits(submittedCode.trim());
    if (!mobile || !/^[0-9]{6}$/.test(code)) return null;

    return transact(async (repository) => {
      const challenge = await repository.lock(id, mobile);
      const verifiedAt = now();
      if (
        !challenge ||
        challenge.expiresAt <= verifiedAt ||
        challenge.attemptsRemaining <= 0
      )
        return null;
      if (!matches(id, mobile, code, challenge.codeHash)) {
        await repository.consumeAttempt(id);
        return null;
      }

      await repository.consumeChallenge(id);
      return onVerified(repository, mobile, verifiedAt);
    });
  };
}
