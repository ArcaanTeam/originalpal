import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { uploadTicketAttachment } from "./ticketAttachmentHandler";

it("requires sign-in and rejects unsupported media before storage", async () => {
  const save = vi.fn();
  const readCustomer = vi.fn();
  const id = "764e1eb0-ad49-4a87-8f92-c00000000001";
  const request = new NextRequest("http://localhost", {
    method: "POST",
    body: "text",
    headers: { "Content-Type": "text/plain" },
  });
  expect(
    (await uploadTicketAttachment(request, id, { save, readCustomer })).status,
  ).toBe(401);
  readCustomer.mockResolvedValue({ id: "customer" });
  request.cookies.set("originalpal_customer_session", "a".repeat(43));
  expect(
    (await uploadTicketAttachment(request, id, { save, readCustomer })).status,
  ).toBe(400);
  expect(save).not.toHaveBeenCalled();
});
