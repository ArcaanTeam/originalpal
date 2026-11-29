CREATE TABLE "originalpal"."customer_otp_challenges" (
	"id" uuid PRIMARY KEY NOT NULL,
	"mobile" varchar(11) NOT NULL,
	"code_hash" varchar(64) NOT NULL,
	"expires_at" timestamp (6) with time zone NOT NULL,
	"attempts_remaining" integer NOT NULL,
	"consumed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "customer_otp_challenges_attempts_valid" CHECK ("originalpal"."customer_otp_challenges"."attempts_remaining" >= 0),
	CONSTRAINT "customer_otp_challenges_expiry_valid" CHECK ("originalpal"."customer_otp_challenges"."expires_at" > "originalpal"."customer_otp_challenges"."created_at")
);
--> statement-breakpoint
CREATE INDEX "customer_otp_challenges_mobile_created_idx" ON "originalpal"."customer_otp_challenges" USING btree ("mobile","created_at");