import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { invalid, unauthorized } from "@/lib/application/errors";
import { customerOtpIssueLimits } from "@/lib/application/usecase/customer/issueCustomerOtp";
import { writeError } from "@/lib/presentation/http/errors";

export const customerSessionCookie = "originalpal_customer_session";
const headers = { "Cache-Control": "private, no-store" };
const mobile = z.string().max(32);
const command = z.discriminatedUnion("action", [
  z.object({ action: z.literal("issue"), mobile }),
  z.object({
    action: z.literal("verify"),
    mobile,
    id: z.uuidv4(),
    code: z.string().max(12),
  }),
  z.object({ action: z.literal("logout") }),
]);

export function parseCustomerSessionToken(value: string | undefined) {
  return z
    .string()
    .regex(/^[A-Za-z0-9_-]{43}$/)
    .safeParse(value).data;
}

export async function customerAuthHandler(
  request: NextRequest,
  dependencies: {
    issue(mobile: string): Promise<{ id: string; expiresAt: Date }>;
    signIn(
      id: string,
      mobile: string,
      code: string,
    ): Promise<{ token: string; expiresAt: Date } | null>;
    revoke(token: string): Promise<void>;
  },
  secure: boolean,
) {
  try {
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      throw invalid(
        "invalid_customer_auth_request",
        "expected a same-site JSON request",
      );
    }
    const parsed = command.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid(
        "invalid_customer_auth_request",
        "invalid customer sign-in request",
      );

    const data = parsed.data;
    if (data.action === "issue") {
      const challenge = await dependencies.issue(data.mobile);
      return NextResponse.json(
        {
          ...challenge,
          resendAfterSeconds: customerOtpIssueLimits.cooldownMs / 1000,
        },
        { headers },
      );
    }

    const cookieOptions = {
      httpOnly: true,
      secure,
      sameSite: "lax" as const,
      path: "/",
    };
    if (data.action === "logout") {
      const token = parseCustomerSessionToken(
        request.cookies.get(customerSessionCookie)?.value,
      );
      if (token) await dependencies.revoke(token);
      const response = NextResponse.json({ authenticated: false }, { headers });
      response.cookies.set(customerSessionCookie, "", {
        ...cookieOptions,
        maxAge: 0,
      });
      return response;
    }

    const session = await dependencies.signIn(data.id, data.mobile, data.code);
    if (!session)
      throw unauthorized(
        "invalid or expired sign-in code",
        "customer_otp_invalid",
      );

    const response = NextResponse.json({ authenticated: true }, { headers });
    response.cookies.set(customerSessionCookie, session.token, {
      ...cookieOptions,
      expires: session.expiresAt,
    });
    return response;
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
