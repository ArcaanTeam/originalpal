import type { Metadata } from "next";

export function storeMetadata(
  origin: string | undefined,
  path: string,
  details: { title: string; description: string },
  type: "article" | "website" = "website",
): Metadata {
  const url = origin ? new URL(path, origin).href : undefined;
  return {
    ...details,
    alternates: url ? { canonical: url } : undefined,
    openGraph: { ...details, url, locale: "fa_IR", type },
  };
}
