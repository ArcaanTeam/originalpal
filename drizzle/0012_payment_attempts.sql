CREATE TABLE "originalpal"."payment_attempts" (
	"order_id" uuid NOT NULL,
	"provider" varchar(80) NOT NULL,
	"authority" varchar(180) NOT NULL,
	"amount_toman" numeric(24, 0) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "payment_attempts_provider_authority_pk" PRIMARY KEY("provider","authority"),
	CONSTRAINT "payment_attempts_positive_amount" CHECK ("originalpal"."payment_attempts"."amount_toman" > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."payment_attempts" ADD CONSTRAINT "payment_attempts_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "payment_attempts_order_idx" ON "originalpal"."payment_attempts" USING btree ("order_id");