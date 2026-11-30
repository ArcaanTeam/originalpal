import { expect, it } from "vitest";
import { parseTicketForm, parseTicketReply } from "./ticketForm";

it("creates a ticket message without requiring an order", () => {
  const form = new FormData();
  form.set("subject", " پیگیری سفارش ");
  form.set("message", " لطفاً بررسی کنید. ");
  form.set("orderId", "");
  expect(parseTicketForm(form)).toEqual({
    subject: "پیگیری سفارش",
    message: "لطفاً بررسی کنید.",
    orderId: null,
  });
  form.set("orderId", "untrusted-order");
  expect(parseTicketForm(form)).toBeNull();
});

it("validates a follow-up reply without trusting a customer identifier", () => {
  const form = new FormData();
  form.set("ticketId", "865f204f-9acd-4747-87b6-2242bc423789");
  form.set("customerId", "someone-else");
  form.set("message", " هنوز بسته را دریافت نکرده‌ام. ");
  expect(parseTicketReply(form)).toEqual({
    ticketId: "865f204f-9acd-4747-87b6-2242bc423789",
    message: "هنوز بسته را دریافت نکرده‌ام.",
  });
});
