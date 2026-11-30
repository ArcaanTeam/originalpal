import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { customerSessionCookie } from "@/lib/presentation/http/customer/customerAuth";
import {
  downloadReturnEvidence,
  uploadReturnEvidence,
} from "./returnEvidenceHandler";

const id = "eef347b1-e7ae-4a11-bec9-dfa9d30087f8";
const body = Uint8Array.of(255, 216, 255, 224);
function request(cookie?: string, site = "same-origin") {
  return new NextRequest(
    `http://localhost/api/store/customer/returns/${id}/evidence`,
    {
      method: "POST",
      headers: {
        "content-type": "image/jpeg",
        "sec-fetch-site": site,
        ...(cookie && { cookie: `${customerSessionCookie}=${cookie}` }),
      },
      body,
    },
  );
}

it("enforces customer sign-in before processing evidence", async () => {
  const save = vi.fn();
  const response = await uploadReturnEvidence(request(), id, {
    save,
    readCustomer: vi.fn(),
  });
  expect(response.status).toBe(401);
  expect(save).not.toHaveBeenCalled();
});

it("stores evidence under the authenticated owner and rejects cross-site uploads", async () => {
  const save = vi.fn().mockResolvedValue("evidence-id");
  const deps = { save, readCustomer: async () => ({ id: "customer" }) };
  expect(
    (
      await uploadReturnEvidence(
        request("a".repeat(43), "cross-site"),
        id,
        deps,
      )
    ).status,
  ).toBe(400);
  expect(
    (await uploadReturnEvidence(request("a".repeat(43)), id, deps)).status,
  ).toBe(201);
  expect(save).toHaveBeenCalledExactlyOnceWith({
    returnId: id,
    customerId: "customer",
    mediaType: "image/jpeg",
    bytes: body,
  });
});

it("serves downloads only through an authorized, private attachment response", async () => {
  const read = vi
    .fn()
    .mockResolvedValue({ mediaType: "image/jpeg", bytes: body });
  const deps = { read, readCustomer: vi.fn(), isStaff: async () => false };
  const guest = await downloadReturnEvidence(request(), id, id, deps);
  expect(guest.status).toBe(401);
  expect(read).not.toHaveBeenCalled();
  const staff = await downloadReturnEvidence(request(), id, id, {
    ...deps,
    isStaff: async () => true,
  });
  expect(staff.status).toBe(200);
  expect(read).toHaveBeenCalledWith(id, id, { staff: true });
  expect(staff.headers.get("cache-control")).toBe("private, no-store");
  expect(staff.headers.get("content-disposition")).toBe(
    'attachment; filename="return-evidence.jpg"',
  );
  expect(new Uint8Array(await staff.arrayBuffer())).toEqual(body);
});
