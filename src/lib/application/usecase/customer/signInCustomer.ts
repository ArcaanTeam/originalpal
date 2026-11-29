import "server-only";
import {
  verifyCustomerOtpUseCase,
  type CustomerOtpVerificationRepository,
} from "./verifyCustomerOtp";

export interface CustomerSignInRepository extends CustomerOtpVerificationRepository {
  createSession(
    mobile: string,
    tokenHash: string,
    createdAt: Date,
    expiresAt: Date,
  ): Promise<void>;
}

export function signInCustomerUseCase(deps: {
  transact<T>(
    run: (repository: CustomerSignInRepository) => Promise<T>,
  ): Promise<T>;
  matches(id: string, mobile: string, code: string, hash: string): boolean;
  mint(): { token: string; hash: string };
  now(): Date;
}) {
  return verifyCustomerOtpUseCase(
    deps.transact,
    deps.matches,
    deps.now,
    async (repository, mobile, now) => {
      const { token, hash } = deps.mint();
      const expiresAt = new Date(now.getTime() + 30 * 24 * 60 * 60_000);
      await repository.createSession(mobile, hash, now, expiresAt);
      return { token, expiresAt };
    },
  );
}
