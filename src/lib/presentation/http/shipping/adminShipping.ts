import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { unauthorized, validationError } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { DeliveryRateSettings } from "@/lib/application/usecase/shipping/manageDeliveryRates";
import { Permission } from "@/lib/domain/auth/permission";
import {
  collectionPayload,
  privateCollectionHeaders,
} from "@/lib/presentation/http/collection";
import { writeError } from "@/lib/presentation/http/errors";

const rate = z.object({
  method: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9-]+$/i),
  label: z.string().trim().min(1).max(120),
  province: z.string().trim().max(80).nullable(),
  city: z.string().trim().max(80).nullable(),
  priceToman: z.number().int().safe().nonnegative(),
  freeAtToman: z.number().int().safe().nonnegative().nullable(),
  etaDays: z.number().int().min(1).max(365),
  active: z.boolean(),
});

export async function adminShippingHandler(
  request: Request,
  session: VerifiedAccessToken | null,
  deps: {
    list: () => Promise<DeliveryRateSettings[]>;
    save: (input: DeliveryRateSettings) => Promise<void>;
  },
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (request.method === "GET") {
      return Response.json(
        collectionPayload(
          new URL(request.url).searchParams,
          "rates",
          await deps.list(),
          {
            id: (rate) =>
              JSON.stringify([rate.method, rate.province, rate.city]),
            search: ["method", "label", "province", "city"],
            sorts: [
              "method",
              "label",
              "province",
              "city",
              "priceToman",
              "etaDays",
              "active",
            ],
            filters: { active: ["true", "false"] },
          },
        ),
        { headers: privateCollectionHeaders },
      );
    }

    const parsed = rate.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw validationError(
        "invalid delivery rate",
        parsed.error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          code: issue.code,
          message: issue.message,
        })),
      );
    await deps.save(parsed.data);
    return new Response(null, { status: 204 });
  } catch (error) {
    return writeError(error);
  }
}
