import { expect, it, vi } from "vitest";
import {
  customerOtpIssueLimits,
  issueCustomerOtpUseCase,
} from "./issueCustomerOtp";

const now = new Date("2026-01-01T12:00:00Z");

it("persists a five-minute challenge before delivering the code", async () => {
  const reserve = vi.fn().mockResolvedValue(true);
  const send = vi.fn().mockImplementation(() => {
    expect(reserve).toHaveBeenCalledTimes(1);
  });
  const issue = issueCustomerOtpUseCase({
    reserve,
    send,
    now: () => now,
    id: () => "challenge-id",
    generate: () => "000123",
    digest: () => "digest",
  });

  expect(await issue("+۹۸۹۱۲۳۴۵۶۷۸۹")).toEqual({
    id: "challenge-id",
    expiresAt: new Date(now.getTime() + 300_000),
  });
  expect(reserve).toHaveBeenCalledWith(
    {
      id: "challenge-id",
      mobile: "09123456789",
      codeHash: "digest",
      expiresAt: new Date(now.getTime() + 300_000),
      attemptsRemaining: 5,
      createdAt: now,
    },
    customerOtpIssueLimits,
  );
  expect(send).toHaveBeenCalledWith("09123456789", "000123");
});

it("does not send when phone validation or rate limits prevent issuance", async () => {
  const send = vi.fn();
  const reserve = vi.fn().mockResolvedValue(false);
  const issue = issueCustomerOtpUseCase({
    reserve,
    send,
    now: () => now,
    id: () => "challenge-id",
    generate: () => "000123",
    digest: () => "digest",
  });

  await expect(issue("invalid")).rejects.toMatchObject({
    reasonCode: "customer_mobile_invalid",
  });
  expect(reserve).not.toHaveBeenCalled();
  await expect(issue("09123456789")).rejects.toMatchObject({
    reasonCode: "customer_otp_rate_limited",
  });
  expect(send).not.toHaveBeenCalled();
});
