import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { saveStaffReturnNote } from "@/lib/infrastructure/container";
import { addStaffNoteHandler } from "@/lib/presentation/http/returns/addStaffNote";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return addStaffNoteHandler(request, session, id, saveStaffReturnNote);
}
