import "server-only";
import { conflict, notFound } from "@/lib/application/errors";
import type { SaveReturnEvidence } from "@/lib/application/port/returns";
import type { ReturnStatus } from "@/lib/domain/order/returns";

export const returnEvidenceCountLimit = 5;

export interface ReturnEvidenceWriter {
  lockOwnerRequest(
    id: string,
    customerId: string,
  ): Promise<ReturnStatus | null>;
  count(id: string): Promise<number>;
  insert(
    evidence: Omit<SaveReturnEvidence, "customerId"> & { id: string },
  ): Promise<void>;
}

export async function addReturnEvidence(
  repository: ReturnEvidenceWriter,
  evidence: SaveReturnEvidence,
  id: string,
) {
  const { customerId, ...data } = evidence;
  const status = await repository.lockOwnerRequest(data.returnId, customerId);
  if (!status) throw notFound("return_not_found", "return request not found");
  if (status !== "requested")
    throw conflict(
      "return_state_conflict",
      "evidence can only be added while awaiting review",
    );
  if ((await repository.count(data.returnId)) >= returnEvidenceCountLimit) {
    throw conflict(
      "return_evidence_limit",
      "no more evidence can be attached to this return",
    );
  }
  await repository.insert({ ...data, id });
  return id;
}
