import { connection } from "next/server";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readStaffContactPage } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import {
  panelCollectionQuery,
  type CollectionPageParams,
} from "@/lib/presentation/http/panelCollectionQueries";
import { staffContactCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import AdminContactUI from "./AdminContactUI";

export default async function AdminContactPage({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/contact");
  const query = panelCollectionQuery(
    await searchParams,
    staffContactCollectionRules,
  );
  const { rows: messages, pagination } = await readStaffContactPage(query);
  const labels = getDictionary();
  const t = labels.contact;
  return (
    <AdminContactUI
      messages={messages.map(({ createdAt, ...message }) => ({
        ...message,
        date: faDateTimeFormatter.format(createdAt),
      }))}
      collection={{ query: { ...query, page: pagination.page }, pagination }}
      translations={t}
    />
  );
}
