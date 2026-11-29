CREATE TABLE "originalpal"."customer_sessions" (
	"token_hash" varchar(64) PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"expires_at" timestamp (6) with time zone NOT NULL,
	CONSTRAINT "customer_sessions_expiry_valid" CHECK ("originalpal"."customer_sessions"."expires_at" > "originalpal"."customer_sessions"."created_at")
);
--> statement-breakpoint
CREATE TABLE "originalpal"."customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "customers_mobile_unique" UNIQUE("mobile")
);
--> statement-breakpoint
ALTER TABLE "originalpal"."customer_sessions" ADD CONSTRAINT "customer_sessions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."customers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customer_sessions_customer_id_idx" ON "originalpal"."customer_sessions" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "customer_sessions_expiry_idx" ON "originalpal"."customer_sessions" USING btree ("expires_at");