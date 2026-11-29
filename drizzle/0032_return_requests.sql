CREATE TYPE "originalpal"."ReturnStatus" AS ENUM('requested', 'approved', 'rejected', 'received', 'refunded');--> statement-breakpoint
CREATE TABLE "originalpal"."return_requests" (
	"id" uuid PRIMARY KEY NOT NULL,
	"order_id" uuid NOT NULL,
	"variant_id" uuid NOT NULL,
	"quantity" integer NOT NULL,
	"reason" varchar(120) NOT NULL,
	"description" varchar(3000) NOT NULL,
	"status" "originalpal"."ReturnStatus" DEFAULT 'requested' NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "return_requests_order_line_key" UNIQUE("order_id","variant_id"),
	CONSTRAINT "return_requests_quantity_positive" CHECK ("originalpal"."return_requests"."quantity" > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."return_requests" ADD CONSTRAINT "return_requests_order_id_variant_id_order_lines_order_id_variant_id_fk" FOREIGN KEY ("order_id","variant_id") REFERENCES "originalpal"."order_lines"("order_id","variant_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "return_requests_status_created_idx" ON "originalpal"."return_requests" USING btree ("status","created_at");