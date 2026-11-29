import { expect, it, vi } from "vitest";
import { signInCustomerUseCase } from "./signInCustomer";

it("creates a session inside verification and returns the opaque token only on success", async () => {
  const date = new Date("2026-01-01");
  const session = vi.fn();
  const transact = vi.fn(async (run) =>
    run({
      lock: async () => ({
        codeHash: "digest",
        expiresAt: new Date(date.getTime() + 1000),
        attemptsRemaining: 1,
      }),
      consumeAttempt: vi.fn(),
      consumeChallenge: vi.fn(),
      createSession: session,
    }),
  );
  const matches = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  const signIn = signInCustomerUseCase({
    transact,
    matches,
    mint: () => ({ token: "opaque", hash: "hashed" }),
    now: () => date,
  });
  expect(await signIn("challenge", "09123456789", "123456")).toBeNull();
  expect(session).not.toHaveBeenCalled();
  const result = await signIn("challenge", "09123456789", "123456");
  expect(result?.token).toBe("opaque");
  expect(result?.expiresAt.getTime()).toBeGreaterThan(date.getTime());
  expect(session).toHaveBeenCalledExactlyOnceWith(
    "09123456789",
    "hashed",
    date,
    result?.expiresAt,
  );
  expect(transact).toHaveBeenCalledTimes(2);
});
