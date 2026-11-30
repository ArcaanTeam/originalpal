CREATE TABLE "originalpal"."return_evidence_files" (
	"id" uuid PRIMARY KEY NOT NULL,
	"return_id" uuid NOT NULL,
	"media_type" varchar(24) NOT NULL,
	"bytes" "bytea" NOT NULL,
	"created_at" timestamp (6) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
	CONSTRAINT "return_evidence_files_supported_media" CHECK ("originalpal"."return_evidence_files"."media_type" IN ('image/jpeg', 'image/png', 'image/webp', 'video/mp4')),
	CONSTRAINT "return_evidence_files_size" CHECK (octet_length("originalpal"."return_evidence_files"."bytes") BETWEEN 1 AND CASE WHEN "originalpal"."return_evidence_files"."media_type" = 'video/mp4' THEN 50000000 ELSE 5000000 END)
);
--> statement-breakpoint
ALTER TABLE "originalpal"."return_evidence_files" ADD CONSTRAINT "return_evidence_files_return_id_return_requests_id_fk" FOREIGN KEY ("return_id") REFERENCES "originalpal"."return_requests"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "return_evidence_files_return_id_idx" ON "originalpal"."return_evidence_files" USING btree ("return_id");