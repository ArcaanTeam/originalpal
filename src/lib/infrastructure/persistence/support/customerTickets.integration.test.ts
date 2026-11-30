import { randomInt, randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import {
  closeDatabase,
  createDatabase,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  users,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import {
  appendCustomerTicketReply,
  createCustomerTicket,
  listCustomerTicketMessages,
  listCustomerTickets,
} from "./customerTickets";
import {
  readStaffTicket,
  readStaffTicketMessages,
  updateStaffTicket,
} from "./staffTickets";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "customer support tickets",
  () => {
    const db = createDatabase();
    afterAll(() => closeDatabase(db));
    it("saves a private ticket and its first message together", async () => {
      await expect(
        db.transaction(async (tx) => {
          const customerId = randomUUID();
          await tx.insert(customers).values({
            id: customerId,
            mobile: "090" + String(randomInt(100_000_000)).padStart(8, "0"),
          });
          const input = {
            subject: "Delivery question",
            message: "Please check the delivery estimate",
            orderId: null,
          };
          await expect(
            createCustomerTicket(tx, customerId, {
              ...input,
              orderId: randomUUID(),
            }),
          ).resolves.toBe(false);
          await expect(
            createCustomerTicket(tx, customerId, input),
          ).resolves.toBe(true);
          const tickets = await listCustomerTickets(tx, customerId, 0, 10);
          expect(tickets).toEqual([
            expect.objectContaining({ subject: input.subject, status: "open" }),
          ]);
          const ids = tickets.map((ticket) => ticket.id);
          await expect(
            listCustomerTicketMessages(tx, customerId, ids),
          ).resolves.toEqual([
            expect.objectContaining({
              body: input.message,
              sender: "customer",
            }),
          ]);
          await expect(
            listCustomerTickets(tx, randomUUID(), 0, 10),
          ).resolves.toEqual([]);
          await expect(
            listCustomerTicketMessages(tx, randomUUID(), ids),
          ).resolves.toEqual([]);
          const actorId = randomUUID();
          const username = `ticket-staff-${actorId.slice(0, 8)}`;
          await tx.insert(users).values({
            id: actorId,
            username,
            passwordHash: "fixture-only",
            role: "Admin",
          });
          const reply = "The delivery estimate is tomorrow.";
          const update = {
            id: ids[0],
            status: "in_progress",
            priority: "high",
            reply,
            assignSelf: true,
            actorId,
          } as const;
          await expect(
            updateStaffTicket(tx, { ...update, id: randomUUID() }),
          ).resolves.toBe(false);
          await expect(updateStaffTicket(tx, update)).resolves.toBe(true);
          await expect(readStaffTicket(tx, ids[0])).resolves.toMatchObject({
            status: "in_progress",
            priority: "high",
            assigneeName: username,
          });
          const thread = await listCustomerTicketMessages(tx, customerId, ids);
          expect(thread).toHaveLength(2);
          expect(thread).toEqual(
            expect.arrayContaining([
              expect.objectContaining({
                body: input.message,
                sender: "customer",
              }),
              expect.objectContaining({ body: reply, sender: "staff" }),
            ]),
          );
          const followUp = "I will be available to receive the order.";
          await expect(
            appendCustomerTicketReply(tx, randomUUID(), ids[0], followUp),
          ).resolves.toBe("missing");
          await expect(
            appendCustomerTicketReply(tx, customerId, ids[0], followUp),
          ).resolves.toBe("saved");
          await updateStaffTicket(tx, {
            ...update,
            status: "closed",
            reply: "",
          });
          await expect(
            appendCustomerTicketReply(tx, customerId, ids[0], "A late message"),
          ).resolves.toBe("closed");
          await expect(
            listCustomerTicketMessages(tx, customerId, ids),
          ).resolves.toEqual(
            expect.arrayContaining([
              expect.objectContaining({ body: followUp, sender: "customer" }),
            ]),
          );
          await expect(
            readStaffTicketMessages(tx, ids[0]),
          ).resolves.toHaveLength(3);
          tx.rollback();
        }),
      ).rejects.toThrow("Rollback");
    });
  },
);
