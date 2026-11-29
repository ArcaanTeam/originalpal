CREATE TABLE "originalpal"."fulfillment_events" (
	"order_id" uuid NOT NULL,
	"status" "originalpal"."OrderStatus" NOT NULL,
	"actor_id" uuid NOT NULL,
	"carrier" varchar(100),
	"tracking_code" varchar(100),
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "fulfillment_events_order_id_status_pk" PRIMARY KEY("order_id","status"),
	CONSTRAINT "fulfillment_events_valid_status" CHECK ("originalpal"."fulfillment_events"."status" IN ('processing', 'shipped', 'delivered')),
	CONSTRAINT "fulfillment_events_tracking" CHECK (("originalpal"."fulfillment_events"."status" = 'shipped' AND "originalpal"."fulfillment_events"."carrier" IS NOT NULL AND "originalpal"."fulfillment_events"."tracking_code" IS NOT NULL) OR ("originalpal"."fulfillment_events"."status" <> 'shipped' AND "originalpal"."fulfillment_events"."carrier" IS NULL AND "originalpal"."fulfillment_events"."tracking_code" IS NULL))
);
--> statement-breakpoint
ALTER TABLE "originalpal"."fulfillment_events" ADD CONSTRAINT "fulfillment_events_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;