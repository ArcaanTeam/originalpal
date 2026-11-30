import { connection } from "next/server";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readContactMessages } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminContactUI from "./AdminContactUI";

const pageSize = 25;
const maxPage = 50_000;

export default async function AdminContactPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/contact");
  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPage)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const messages = await readContactMessages(
    (page - 1) * pageSize,
    pageSize + 1,
  );
  const labels = getDictionary();
  const t = labels.contact;
  return (
    <AdminContactUI
      messages={messages
        .slice(0, pageSize)
        .map(({ createdAt, ...message }) => ({
          ...message,
          date: faDateTimeFormatter.format(createdAt),
        }))}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < maxPage && messages.length > pageSize
          ? `?page=${page + 1}`
          : undefined
      }
      translations={t}
    />
  );
}
