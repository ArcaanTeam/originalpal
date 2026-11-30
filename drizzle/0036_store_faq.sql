CREATE TABLE "originalpal"."faq_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"question" varchar(200) NOT NULL,
	"answer" varchar(3000) NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	CONSTRAINT "faq_entries_valid_content" CHECK (length(btrim("originalpal"."faq_entries"."question")) > 0 AND length(btrim("originalpal"."faq_entries"."answer")) > 0 AND "originalpal"."faq_entries"."position" >= 0)
);
--> statement-breakpoint
CREATE INDEX "faq_entries_public_position_idx" ON "originalpal"."faq_entries" USING btree ("position","id") WHERE "originalpal"."faq_entries"."published";