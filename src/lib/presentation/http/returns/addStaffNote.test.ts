import { expect, it, vi } from "vitest";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import { addStaffNoteHandler } from "./addStaffNote";

const id = "92ea76ea-5c6d-4465-a055-fae1785d4bbe";
const admin: VerifiedAccessToken = {
  sub: "staff-id",
  username: "operator",
  sid: "session",
  role: "Admin",
  expiresAt: new Date(),
};
function request(note: string) {
  return new Request(
    "https://example.test/api/admin/returns/" + id + "/notes",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ note }),
    },
  );
}

it("requires staff authorization and records the authenticated author", async () => {
  const save = vi.fn().mockResolvedValue(undefined);
  expect(
    (
      await addStaffNoteHandler(
        request("پیگیری انبار"),
        { ...admin, role: "Member" },
        id,
        save,
      )
    ).status,
  ).toBe(403);
  expect(
    (await addStaffNoteHandler(request("   "), admin, id, save)).status,
  ).toBe(400);
  expect(
    (await addStaffNoteHandler(request("  پیگیری انبار  "), admin, id, save))
      .status,
  ).toBe(201);
  expect(save).toHaveBeenCalledExactlyOnceWith({
    returnId: id,
    actorId: admin.sub,
    author: admin.username,
    note: "پیگیری انبار",
  });
});
