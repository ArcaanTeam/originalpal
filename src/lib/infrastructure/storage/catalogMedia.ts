import { randomUUID } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import "server-only";
import { detectMimeTypeFromBytes } from "@/lib/domain/entity/uploadedFile";
import { validateReturnEvidence } from "@/lib/domain/order/returnEvidence";
import { bannerVideoName } from "@/lib/domain/product/bannerVideo";
import { getUploadConfig } from "@/lib/infrastructure/env";
import { LocalFileStorage } from "./localFileStorage";

const mediaName =
  /^[a-f0-9-]{36}--[\p{L}\p{N}_-]{1,80}\.(?:webp|jpeg|png|gif)$/u;
export const catalogImageLimit = 5 * 1024 * 1024;

function mediaRoot() {
  return path.join(getUploadConfig().uploadDir, "catalog-images");
}

function option(name: string) {
  return {
    value: `/api/store/catalog-media/${encodeURIComponent(name)}`,
    label: name.slice(38),
  };
}

export async function listCatalogImages() {
  const names = await readdir(mediaRoot()).catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    },
  );
  const previews = await readdir(
    path.join(process.cwd(), "public", "preview-products"),
  ).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  return [
    ...names
      .filter((name) => mediaName.test(name))
      .sort()
      .map(option),
    ...previews
      .filter((name) => /^[a-z0-9-]+\.webp$/.test(name))
      .map((name) => ({
        value: `/preview-products/${name}`,
        label: name,
      })),
  ];
}

export async function saveCatalogImage(file: File) {
  const content = new Uint8Array(await file.arrayBuffer());
  const mime = detectMimeTypeFromBytes(content, "", "");
  const format = mime?.split("/")[1];
  if (
    !format ||
    !["jpeg", "png", "webp", "gif"].includes(format) ||
    !mime?.startsWith("image/")
  ) {
    throw new Error("Unsupported catalog image");
  }
  const label =
    file.name
      .replace(/\.[^.]*$/, "")
      .normalize("NFKC")
      .replace(/[^\p{L}\p{N}_-]+/gu, "-")
      .slice(0, 40) || "image";
  const name = `${randomUUID()}--${label}.${format}`;
  await new LocalFileStorage(mediaRoot()).put({ storageKey: name, content });
  return option(name);
}

export function readCatalogImage(name: string) {
  return mediaName.test(name)
    ? new LocalFileStorage(mediaRoot()).getStream(name)
    : null;
}

export async function saveBannerVideo(file: File) {
  const content = Buffer.from(await file.arrayBuffer());
  if (!validateReturnEvidence("video/mp4", content))
    throw new Error("Invalid MP4");
  const name = `${randomUUID()}--banner.mp4`;
  await new LocalFileStorage(mediaRoot()).put({ storageKey: name, content });
  return option(name);
}

export function readBannerVideo(name: string) {
  return bannerVideoName.test(name)
    ? readFile(path.join(mediaRoot(), name))
    : null;
}
