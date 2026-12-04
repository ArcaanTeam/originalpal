import { connection } from "next/server";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readStaffTicketPage } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import {
  panelCollectionQuery,
  type CollectionPageParams,
} from "@/lib/presentation/http/panelCollectionQueries";
import { staffTicketCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminTicketsUI from "./AdminTicketsUI";
import { adminTicketView } from "./adminTicketView";

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  await connection();
  assertPageRouteAccess(
    await getSessionFromCookies(),
    "/admin/support/tickets",
  );
  const labels = getDictionary().support;
  const query = panelCollectionQuery(
    await searchParams,
    staffTicketCollectionRules,
  );
  const { rows, pagination } = await readStaffTicketPage(query);
  return (
    <AdminTicketsUI
      tickets={rows.map((ticket) => adminTicketView(ticket, labels))}
      statuses={labels.status}
      priorities={labels.priority}
      collection={{ query: { ...query, page: pagination.page }, pagination }}
      translations={labels}
    />
  );
}
