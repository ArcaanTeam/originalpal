CREATE TYPE "originalpal"."MagazineTopicKind" AS ENUM('category', 'tag');--> statement-breakpoint
CREATE TABLE "originalpal"."magazine_post_topics" (
	"post_id" uuid NOT NULL,
	"topic_id" uuid NOT NULL,
	CONSTRAINT "magazine_post_topics_post_id_topic_id_pk" PRIMARY KEY("post_id","topic_id")
);
--> statement-breakpoint
CREATE TABLE "originalpal"."magazine_topics" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "originalpal"."MagazineTopicKind" NOT NULL,
	"slug" varchar(100) NOT NULL,
	"name" varchar(120) NOT NULL,
	CONSTRAINT "magazine_topics_valid" CHECK ("originalpal"."magazine_topics"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(btrim("originalpal"."magazine_topics"."name")) > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."magazine_post_topics" ADD CONSTRAINT "magazine_post_topics_post_id_magazine_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "originalpal"."magazine_posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "originalpal"."magazine_post_topics" ADD CONSTRAINT "magazine_post_topics_topic_id_magazine_topics_id_fk" FOREIGN KEY ("topic_id") REFERENCES "originalpal"."magazine_topics"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "magazine_post_topics_topic_idx" ON "originalpal"."magazine_post_topics" USING btree ("topic_id");--> statement-breakpoint
CREATE UNIQUE INDEX "magazine_topics_kind_slug_key" ON "originalpal"."magazine_topics" USING btree ("kind","slug");