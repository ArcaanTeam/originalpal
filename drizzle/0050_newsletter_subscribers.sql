CREATE TABLE "originalpal"."newsletter_subscribers" (
	"email" varchar(254) PRIMARY KEY NOT NULL,
	"consented_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "newsletter_subscribers_canonical_email" CHECK ("originalpal"."newsletter_subscribers"."email" = lower(btrim("originalpal"."newsletter_subscribers"."email")) AND length("originalpal"."newsletter_subscribers"."email") > 0)
);
