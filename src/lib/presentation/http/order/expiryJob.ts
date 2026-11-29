import { createHash, timingSafeEqual } from "node:crypto";
import { writeError } from "@/lib/presentation/http/errors";

const digest = (value: string) => createHash("sha256").update(value).digest();

export async function handleOrderExpiry<T extends { failed: number }>(
  request: Request,
  secret: string | undefined,
  run: () => Promise<T>,
) {
  const headers = { "Cache-Control": "no-store" };
  if (!secret) return new Response(null, { status: 404, headers });

  const authorization = request.headers.get("authorization");
  if (
    !authorization ||
    !timingSafeEqual(digest(authorization), digest(`Bearer ${secret}`))
  ) {
    return new Response(null, {
      status: 401,
      headers: { ...headers, "WWW-Authenticate": "Bearer" },
    });
  }

  try {
    const result = await run();
    return Response.json(result, {
      status: result.failed ? 500 : 200,
      headers,
    });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
}
