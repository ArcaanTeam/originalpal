import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  changeReturnStatus,
  creditReturnWallet,
} from "@/lib/infrastructure/container";
import { reviewReturnHandler } from "@/lib/presentation/http/returns/reviewReturn";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return reviewReturnHandler(
    request,
    session,
    id,
    (returnId, status, actorId) =>
      status === "refund_to_wallet"
        ? creditReturnWallet({ returnId, actorId })
        : changeReturnStatus(returnId, status),
  );
}
