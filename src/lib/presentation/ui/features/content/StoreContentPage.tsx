import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { findPublicStorefrontPage } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreContentPageUI from "./StoreContentPageUI";

export const getPublicStoreContent = cache(async (slug: string) => {
  await connection();
  return slug && slug.length <= 160 ? findPublicStorefrontPage(slug) : null;
});

export default async function StoreContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getPublicStoreContent(slug);
  if (!page) notFound();
  return (
    <StoreContentPageUI
      title={page.title}
      body={page.body}
      back={getDictionary().store.backToStore}
    />
  );
}
