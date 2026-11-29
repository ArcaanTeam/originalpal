CREATE TABLE "originalpal"."wallet_entries" (
	"return_id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"amount_toman" numeric(24, 0) NOT NULL,
	"balance_after_toman" numeric(24, 0) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "wallet_entries_credit_valid" CHECK ("originalpal"."wallet_entries"."amount_toman" > 0 AND "originalpal"."wallet_entries"."balance_after_toman" >= "originalpal"."wallet_entries"."amount_toman")
);
--> statement-breakpoint
CREATE TABLE "originalpal"."wallets" (
	"customer_id" uuid PRIMARY KEY NOT NULL,
	"balance_toman" numeric(24, 0) NOT NULL,
	CONSTRAINT "wallets_balance_nonnegative" CHECK ("originalpal"."wallets"."balance_toman" >= 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."wallet_entries" ADD CONSTRAINT "wallet_entries_return_id_return_requests_id_fk" FOREIGN KEY ("return_id") REFERENCES "originalpal"."return_requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."wallet_entries" ADD CONSTRAINT "wallet_entries_customer_id_wallets_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."wallets"("customer_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."wallets" ADD CONSTRAINT "wallets_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."customers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "wallet_entries_customer_created_idx" ON "originalpal"."wallet_entries" USING btree ("customer_id","created_at");