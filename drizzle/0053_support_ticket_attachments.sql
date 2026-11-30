CREATE TABLE "originalpal"."support_ticket_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"media_type" varchar(40) NOT NULL,
	"bytes" "bytea" NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "support_ticket_attachments_valid" CHECK ("originalpal"."support_ticket_attachments"."media_type" in ('image/jpeg','image/png','image/webp') AND octet_length("originalpal"."support_ticket_attachments"."bytes") BETWEEN 1 AND 5242880)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."support_ticket_attachments" ADD CONSTRAINT "support_ticket_attachments_ticket_id_support_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "originalpal"."support_tickets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "support_ticket_attachments_ticket_idx" ON "originalpal"."support_ticket_attachments" USING btree ("ticket_id","created_at");