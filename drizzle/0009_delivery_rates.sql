CREATE TABLE "originalpal"."delivery_rates" (
	"id" uuid PRIMARY KEY NOT NULL,
	"method" varchar(80) NOT NULL,
	"label" varchar(120) NOT NULL,
	"province" varchar(80),
	"city" varchar(80),
	"price_toman" bigint NOT NULL,
	"free_at_toman" bigint,
	"eta_days" integer NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "delivery_rates_method_destination_key" UNIQUE NULLS NOT DISTINCT("method","province","city"),
	CONSTRAINT "delivery_rates_city_requires_province" CHECK ("originalpal"."delivery_rates"."city" IS NULL OR "originalpal"."delivery_rates"."province" IS NOT NULL),
	CONSTRAINT "delivery_rates_valid_terms" CHECK ("originalpal"."delivery_rates"."price_toman" BETWEEN 0 AND 9007199254740991 AND ("originalpal"."delivery_rates"."free_at_toman" IS NULL OR "originalpal"."delivery_rates"."free_at_toman" BETWEEN 0 AND 9007199254740991) AND "originalpal"."delivery_rates"."eta_days" >= 1)
);
