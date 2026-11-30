import { and, count, eq } from "drizzle-orm";
import "server-only";
import type { ReturnEvidenceWriter } from "@/lib/application/usecase/returns/addReturnEvidence";
import type { DbExecutor } from "@/lib/infrastructure/persistence/drizzle/client";
import {
  orders,
  returnEvidenceFiles,
  returnRequests,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleReturnEvidenceRepository implements ReturnEvidenceWriter {
  constructor(private readonly db: DbExecutor) {}

  async lockOwnerRequest(id: string, customerId: string) {
    const [row] = await this.db
      .select({ status: returnRequests.status })
      .from(returnRequests)
      .innerJoin(orders, eq(orders.id, returnRequests.orderId))
      .where(and(eq(returnRequests.id, id), eq(orders.customerId, customerId)))
      .for("update");
    return row?.status ?? null;
  }

  async count(id: string) {
    const [row] = await this.db
      .select({ total: count() })
      .from(returnEvidenceFiles)
      .where(eq(returnEvidenceFiles.returnId, id));
    return row.total;
  }

  async insert(row: Parameters<ReturnEvidenceWriter["insert"]>[0]) {
    await this.db
      .insert(returnEvidenceFiles)
      .values({ ...row, bytes: Buffer.from(row.bytes) });
  }

  async read(
    returnId: string,
    id: string,
    access: { customerId: string } | { staff: true },
  ) {
    const [row] = await this.db
      .select({
        mediaType: returnEvidenceFiles.mediaType,
        bytes: returnEvidenceFiles.bytes,
      })
      .from(returnEvidenceFiles)
      .innerJoin(
        returnRequests,
        eq(returnEvidenceFiles.returnId, returnRequests.id),
      )
      .innerJoin(orders, eq(orders.id, returnRequests.orderId))
      .where(
        and(
          eq(returnEvidenceFiles.id, id),
          eq(returnEvidenceFiles.returnId, returnId),
          "customerId" in access
            ? eq(orders.customerId, access.customerId)
            : undefined,
        ),
      );
    return row ?? null;
  }
}
