import { expect, it } from "vitest";
import { parseStaffTicketForm } from "./staffTicketForm";

it("accepts status changes with an optional reply and assignment", () => {
  const form = new FormData();
  form.set("id", "865f204f-9acd-4747-87b6-2242bc423789");
  form.set("status", "closed");
  form.set("priority", "high");
  form.set("reply", " درخواست بررسی شد. ");
  form.set("assignSelf", "on");
  expect(parseStaffTicketForm(form)).toMatchObject({
    status: "closed",
    priority: "high",
    reply: "درخواست بررسی شد.",
    assignSelf: true,
  });
  form.set("status", "invalid");
  expect(parseStaffTicketForm(form)).toBeNull();
});
