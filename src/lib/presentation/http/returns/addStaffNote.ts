import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { invalid, notFound, unauthorized } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { AddStaffReturnNote } from "@/lib/application/port/returns";
import { Permission } from "@/lib/domain/auth/permission";
import { writeError } from "@/lib/presentation/http/errors";

const body = z.object({ note: z.string().trim().min(1).max(2000) }).strict();
const headers = { "Cache-Control": "private, no-store" };

export async function addStaffNoteHandler(
  request: Request,
  session: VerifiedAccessToken | null,
  id: string,
  save: (input: AddStaffReturnNote) => Promise<void>,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (!z.uuid().safeParse(id).success)
      throw notFound("return_not_found", "return request not found");
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() !== "application/json"
    ) {
      throw invalid("return_note_invalid", "expected a same-site JSON request");
    }
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success)
      throw invalid("return_note_invalid", "a staff note is required");
    await save({
      returnId: id,
      actorId: session.sub,
      author: session.username,
      note: parsed.data.note,
    });
    return Response.json({ saved: true }, { status: 201, headers });
  } catch (error) {
    const response = writeError(error);
    response.headers.set("Cache-Control", headers["Cache-Control"]);
    return response;
  }
}
