CREATE TYPE "originalpal"."TicketPriority" AS ENUM('low', 'normal', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "originalpal"."TicketSender" AS ENUM('customer', 'staff');--> statement-breakpoint
CREATE TYPE "originalpal"."TicketStatus" AS ENUM('open', 'in_progress', 'closed');--> statement-breakpoint
CREATE TABLE "originalpal"."support_ticket_messages" (
	"id" uuid PRIMARY KEY NOT NULL,
	"ticket_id" uuid NOT NULL,
	"sender" "originalpal"."TicketSender" NOT NULL,
	"author_id" uuid NOT NULL,
	"body" varchar(3000) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE TABLE "originalpal"."support_tickets" (
	"id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"order_id" uuid,
	"assignee_id" uuid,
	"subject" varchar(160) NOT NULL,
	"priority" "originalpal"."TicketPriority" DEFAULT 'normal' NOT NULL,
	"status" "originalpal"."TicketStatus" DEFAULT 'open' NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
ALTER TABLE "originalpal"."support_ticket_messages" ADD CONSTRAINT "support_ticket_messages_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "originalpal"."support_tickets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."support_tickets" ADD CONSTRAINT "support_tickets_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."customers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."support_tickets" ADD CONSTRAINT "support_tickets_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."support_tickets" ADD CONSTRAINT "support_tickets_assignee_id_users_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "originalpal"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "support_ticket_messages_ticket_created_idx" ON "originalpal"."support_ticket_messages" USING btree ("ticket_id","created_at","id");--> statement-breakpoint
CREATE INDEX "support_tickets_customer_created_idx" ON "originalpal"."support_tickets" USING btree ("customer_id","created_at","id");--> statement-breakpoint
CREATE INDEX "support_tickets_status_created_idx" ON "originalpal"."support_tickets" USING btree ("status","created_at","id");