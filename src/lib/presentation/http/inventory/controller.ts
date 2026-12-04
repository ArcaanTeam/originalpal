import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { unauthorized, validationError } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type {
  InventoryItem,
  StockAdjustment,
} from "@/lib/application/port/inventory";
import type { AdjustStockCommand } from "@/lib/application/usecase/inventory/adjustStock";
import { Permission } from "@/lib/domain/auth/permission";
import { MAX_STOCK } from "@/lib/domain/inventory/stock";
import {
  collectionPayload,
  privateCollectionHeaders,
} from "@/lib/presentation/http/collection";
import { writeError } from "@/lib/presentation/http/errors";

const adjustment = z.object({
  id: z.uuid(),
  variantId: z.uuid(),
  delta: z
    .number()
    .int()
    .min(-MAX_STOCK)
    .max(MAX_STOCK)
    .refine((delta) => delta !== 0),
  reason: z.string().trim().min(1).max(300),
});

type Dependencies = {
  listInventory(): Promise<InventoryItem[]>;
  listStockAdjustments(): Promise<
    (StockAdjustment & { actorUsername: string | null })[]
  >;
  adjustStock(command: AdjustStockCommand): Promise<StockAdjustment>;
};

export async function adminInventoryHandler(
  deps: Dependencies,
  session: VerifiedAccessToken | null,
  request: Request,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);

    if (request.method === "POST") {
      const parsed = adjustment.safeParse(
        await request.json().catch(() => null),
      );
      if (!parsed.success)
        throw validationError(
          "invalid stock adjustment",
          parsed.error.issues.map((issue) => ({
            field: issue.path.join(".") || "body",
            code: issue.code,
            message: issue.message,
          })),
        );
      return Response.json(
        await deps.adjustStock({ ...parsed.data, actorId: session.sub }),
        { status: 201 },
      );
    }

    const [items, adjustments] = await Promise.all([
      deps.listInventory(),
      deps.listStockAdjustments(),
    ]);
    return Response.json(
      {
        ...collectionPayload(
          new URL(request.url).searchParams,
          "items",
          items,
          {
            id: (item) => item.variantId,
            search: ["name", "sku"],
            sorts: ["name", "sku", "onHand", "reserved", "lowThreshold"],
          },
        ),
        adjustments,
      },
      { headers: privateCollectionHeaders },
    );
  } catch (error) {
    return writeError(error);
  }
}
