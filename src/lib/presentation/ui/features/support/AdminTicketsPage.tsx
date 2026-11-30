import { connection } from "next/server";
import { z } from "zod";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { listAdminTickets } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import AdminTicketsUI from "./AdminTicketsUI";
import { adminTicketView } from "./adminTicketView";

const size = 25;
const maxPage = 50_000;

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  await connection();
  assertPageRouteAccess(
    await getSessionFromCookies(),
    "/admin/support/tickets",
  );
  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(maxPage)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const rows = await listAdminTickets((page - 1) * size, size + 1);
  const labels = getDictionary().support;
  return (
    <AdminTicketsUI
      tickets={rows
        .slice(0, size)
        .map((ticket) => adminTicketView(ticket, labels))}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < maxPage && rows.length > size ? `?page=${page + 1}` : undefined
      }
      translations={labels}
    />
  );
}
