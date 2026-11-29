CREATE TYPE "originalpal"."PaymentReceiptOutcome" AS ENUM('applied', 'amount_mismatch', 'reservation_expired', 'order_closed');--> statement-breakpoint
CREATE TABLE "originalpal"."payment_receipts" (
	"order_id" uuid NOT NULL,
	"provider" varchar(80) NOT NULL,
	"reference" varchar(180) NOT NULL,
	"amount_toman" numeric(24, 0) NOT NULL,
	"outcome" "originalpal"."PaymentReceiptOutcome" NOT NULL,
	"recorded_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "payment_receipts_provider_reference_pk" PRIMARY KEY("provider","reference"),
	CONSTRAINT "payment_receipts_amount_nonnegative" CHECK ("originalpal"."payment_receipts"."amount_toman" >= 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."payment_receipts" ADD CONSTRAINT "payment_receipts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_receipts_order_idx" ON "originalpal"."payment_receipts" USING btree ("order_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_receipts_applied_order_key" ON "originalpal"."payment_receipts" USING btree ("order_id") WHERE "originalpal"."payment_receipts"."outcome" = 'applied';