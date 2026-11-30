CREATE TABLE "originalpal"."return_staff_notes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"return_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"author" text NOT NULL,
	"note" varchar(2000) NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "return_staff_notes_nonempty" CHECK (length(btrim("originalpal"."return_staff_notes"."note")) > 0)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."return_staff_notes" ADD CONSTRAINT "return_staff_notes_return_id_return_requests_id_fk" FOREIGN KEY ("return_id") REFERENCES "originalpal"."return_requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "return_staff_notes_return_created_idx" ON "originalpal"."return_staff_notes" USING btree ("return_id","created_at");