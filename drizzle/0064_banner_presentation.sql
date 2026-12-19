ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "device" varchar(8) DEFAULT 'both' NOT NULL;--> statement-breakpoint
ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "text_color" varchar(7) DEFAULT '#ffffff' NOT NULL;--> statement-breakpoint
ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "button_color" varchar(7) DEFAULT '#f7bb45' NOT NULL;--> statement-breakpoint
ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "button_text_color" varchar(7) DEFAULT '#222831' NOT NULL;--> statement-breakpoint
ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "text_position" varchar(8) DEFAULT 'start' NOT NULL;--> statement-breakpoint
ALTER TABLE "originalpal"."storefront_promotions" ADD COLUMN "button_position" varchar(8) DEFAULT 'start' NOT NULL;