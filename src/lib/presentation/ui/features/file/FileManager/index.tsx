"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useRef, useState, type DragEvent } from "react";
import { cn } from "cn";
import {
  Download,
  ExternalLink,
  FileArchive,
  FileText,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/lib/presentation/ui/components/ui/badge";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";

export type FileManagerScopeOptionView = {
  value: string;
  label: string;
};

export type FileManagerRowView = {
  id: string;
  name: string;
  mimeType: string;
  sizeLabel: string;
  sizeBytes?: number;
  createdAt?: string;
  uploaderLabel: string;
  createdAtLabel: string;
  previewUrl: string;
  downloadUrl: string;
  isImage: boolean;
  isPreviewable: boolean;
};

export interface FileManagerUIProps {
  translations: {
    title: string;
    description: string;
    backLink: string;
    dropzoneTitle: string;
    dropzoneHint: string;
    selectFileButton: string;
    uploadingLabel: string;
    maxSizeHint: string;
    tableHead: {
      name: string;
      type: string;
      size: string;
      uploader: string;
      createdAt: string;
      actions: string;
    };
    previewButton: string;
    downloadButton: string;
    deleteButton: string;
    empty: string;
  };
  remote?: ComponentProps<typeof CollectionTable>["remote"];
  mimeTypes?: string[];
  rows: FileManagerRowView[];
  scope: string;
  scopeOptions: FileManagerScopeOptionView[];
  showScopeFilter: boolean;
  isUploading: boolean;
  uploadProgress: number | null;
  isMutating: boolean;
  acceptAttribute: string;
  onSelectFiles: (files: FileList) => void;
  onSelectScope: (scope: string) => void;
  onClickDeleteFile: (fileId: string) => void;
}

const scopeChipClass =
  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

function FileThumbnail({ row }: { row: FileManagerRowView }) {
  if (row.isImage) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={row.previewUrl}
        alt={row.name}
        className="size-10 shrink-0 rounded-lg border object-cover"
        loading="lazy"
      />
    );
  }

  const Icon =
    row.mimeType === "application/zip"
      ? FileArchive
      : row.mimeType.startsWith("image/")
        ? ImageIcon
        : FileText;

  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-icon-surface text-muted-foreground">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

export default function FileManagerUI(props: FileManagerUIProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!props.isUploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (props.isUploading) {
      return;
    }
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      props.onSelectFiles(event.dataTransfer.files);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 sm:gap-8 sm:p-6">
      <header className="flex flex-col gap-3">
        <Link
          href="/"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          {props.translations.backLink}
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">{props.translations.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {props.translations.description}
          </p>
        </div>
      </header>

      <section
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed bg-card p-6 text-center transition-colors sm:p-8",
          isDragging ? "border-primary bg-primary/5" : "border-border",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={props.acceptAttribute}
          className="sr-only"
          aria-label={props.translations.selectFileButton}
          onChange={(event) => {
            if (event.target.files && event.target.files.length > 0) {
              props.onSelectFiles(event.target.files);
              event.target.value = "";
            }
          }}
        />
        <span className="flex size-12 items-center justify-center rounded-full bg-icon-surface text-brand">
          <UploadCloud className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-medium">
            {props.translations.dropzoneTitle}
          </p>
          <p className="text-xs text-muted-foreground">
            {props.translations.dropzoneHint}
          </p>
          <p className="text-xs text-muted-foreground">
            {props.translations.maxSizeHint}
          </p>
        </div>

        <Button
          type="button"
          loading={props.isUploading}
          disabled={props.isUploading}
          onClick={() => inputRef.current?.click()}
        >
          {props.isUploading
            ? props.translations.uploadingLabel
            : props.translations.selectFileButton}
        </Button>

        {props.isUploading && props.uploadProgress !== null ? (
          <div className="mt-1 w-full max-w-xs space-y-1">
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={props.uploadProgress}
              className="h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full bg-primary transition-[width] duration-150"
                style={{ width: `${props.uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground tabular-nums">
              {props.uploadProgress}%
            </p>
          </div>
        ) : null}
      </section>

      {props.showScopeFilter ? (
        <div className="flex flex-wrap items-center gap-2">
          {props.scopeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={cn(
                scopeChipClass,
                props.scope === option.value
                  ? "border-primary bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:border-primary/40",
              )}
              onClick={() => props.onSelectScope(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}

      <CollectionTable
        label={props.translations.title}
        remote={props.remote}
        empty={props.translations.empty}
        columns={[
          {
            key: "original_name",
            label: props.translations.tableHead.name,
            searchable: true,
            sortable: true,
          },
          {
            key: "mime_type",
            label: props.translations.tableHead.type,
            searchable: true,
            sortable: true,
            options: [
              ...new Set(
                props.mimeTypes ?? props.rows.map((row) => row.mimeType),
              ),
            ].map((value) => ({ value, label: value })),
          },
          {
            key: "size_bytes",
            label: props.translations.tableHead.size,
            sortable: true,
          },
          ...(props.showScopeFilter
            ? [
                {
                  key: "uploader_username",
                  label: props.translations.tableHead.uploader,
                  searchable: true,
                  sortable: true,
                },
              ]
            : []),
          {
            key: "created_at",
            label: props.translations.tableHead.createdAt,
            sortable: true,
          },
          { key: "actions", label: props.translations.tableHead.actions },
        ]}
        rows={props.rows.map((row) => ({
          id: row.id,
          values: {
            original_name: row.name,
            mime_type: row.mimeType,
            size_bytes: row.sizeBytes ?? null,
            uploader_username: row.uploaderLabel,
            created_at: row.createdAt ?? row.createdAtLabel,
          },
          cells: {
            original_name: (
              <div className="flex min-w-36 items-center gap-2">
                <FileThumbnail row={row} />
                <bdi className="wrap-anywhere">{row.name}</bdi>
              </div>
            ),
            mime_type: <Badge variant="secondary">{row.mimeType}</Badge>,
            size_bytes: <bdi>{row.sizeLabel}</bdi>,
            created_at: row.createdAtLabel,
            actions: (
              <div className="flex flex-wrap gap-1">
                {row.isPreviewable && (
                  <Button asChild size="sm" variant="outline">
                    <a
                      href={row.previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink aria-hidden="true" />
                      {props.translations.previewButton}
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <a href={row.downloadUrl} download={row.name}>
                    <Download aria-hidden="true" />
                    {props.translations.downloadButton}
                  </a>
                </Button>
                <Button
                  size="sm"
                  type="button"
                  variant="destructive"
                  disabled={props.isMutating}
                  onClick={() => props.onClickDeleteFile(row.id)}
                >
                  <Trash2 aria-hidden="true" />
                  {props.translations.deleteButton}
                </Button>
              </div>
            ),
          },
        }))}
      />
    </div>
  );
}
