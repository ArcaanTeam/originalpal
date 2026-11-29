CREATE TABLE "originalpal"."order_notification_outbox" (
	"order_id" uuid NOT NULL,
	"kind" varchar(50) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "order_notification_outbox_order_id_kind_pk" PRIMARY KEY("order_id","kind"),
	CONSTRAINT "order_notification_outbox_kind" CHECK ("originalpal"."order_notification_outbox"."kind" IN ('payment_receipt'))
);
--> statement-breakpoint
ALTER TABLE "originalpal"."order_notification_outbox" ADD CONSTRAINT "order_notification_outbox_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "originalpal"."orders"("id") ON DELETE restrict ON UPDATE no action;