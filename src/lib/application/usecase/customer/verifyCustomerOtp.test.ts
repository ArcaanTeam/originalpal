import { expect, it, vi } from "vitest";
import { verifyCustomerOtpUseCase } from "./verifyCustomerOtp";

const now = new Date("2026-01-01");

function fixture() {
  const challenges = {
    lock: vi.fn().mockResolvedValue({
      codeHash: "digest",
      expiresAt: new Date(now.getTime() + 1000),
      attemptsRemaining: 2,
    }),
    consumeAttempt: vi.fn(),
    consumeChallenge: vi.fn(),
  };
  const matches = vi.fn().mockReturnValue(false);
  const verify = verifyCustomerOtpUseCase(
    (op) => op(challenges),
    matches,
    () => now,
    async () => true,
  );
  return { verify, matches, challenges };
}

it("normalizes Iranian mobile and OTP digits before checking and consumes incorrect attempts", async () => {
  const { verify, matches, challenges } = fixture();
  await expect(
    verify("challenge", "+۹۸۹۱۲۳۴۵۶۷۸۹", "۱۲۳۴۵۶"),
  ).resolves.toBeNull();
  expect(challenges.lock).toHaveBeenCalledWith("challenge", "09123456789");
  expect(matches).toHaveBeenCalledWith(
    "challenge",
    "09123456789",
    "123456",
    "digest",
  );
  expect(challenges.consumeAttempt).toHaveBeenCalledWith("challenge");
  expect(challenges.consumeChallenge).not.toHaveBeenCalled();
});

it("declines expired or exhausted challenges and consumes a correct code once", async () => {
  const { verify, matches, challenges } = fixture();
  challenges.lock
    .mockResolvedValueOnce({ expiresAt: now, attemptsRemaining: 2 })
    .mockResolvedValueOnce({
      expiresAt: new Date(now.getTime() + 1000),
      attemptsRemaining: 0,
    });
  expect(await verify("challenge", "09123456789", "123456")).toBeNull();
  expect(await verify("challenge", "09123456789", "123456")).toBeNull();
  expect(matches).not.toHaveBeenCalled();

  matches.mockReturnValue(true);
  expect(await verify("challenge", "09123456789", "123456")).toBe(true);
  expect(challenges.consumeChallenge).toHaveBeenCalledExactlyOnceWith(
    "challenge",
  );
  expect(challenges.consumeAttempt).not.toHaveBeenCalled();
});
