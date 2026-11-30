CREATE TYPE "originalpal"."ProductQuestionStatus" AS ENUM('pending', 'approved', 'rejected');--> statement-breakpoint
CREATE TABLE "originalpal"."product_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"customer_id" uuid,
	"body" varchar(1000) NOT NULL,
	"answer" varchar(2000),
	"status" "originalpal"."ProductQuestionStatus" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "product_questions_nonblank_body" CHECK (length(btrim("originalpal"."product_questions"."body")) > 0),
	CONSTRAINT "product_questions_nonblank_answer" CHECK ("originalpal"."product_questions"."answer" IS NULL OR length(btrim("originalpal"."product_questions"."answer")) > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."product_questions" ADD CONSTRAINT "product_questions_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "originalpal"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."product_questions" ADD CONSTRAINT "product_questions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "originalpal"."customers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_questions_product_status_created_idx" ON "originalpal"."product_questions" USING btree ("product_id","status","created_at","id");