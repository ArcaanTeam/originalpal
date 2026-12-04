import { notFound } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import type { CustomerReturn } from "@/lib/application/port/returns";
import {
  STAFF_RETURN_STATUSES,
  type StaffReturnAction,
  staffReturnPreviousStatus,
} from "@/lib/domain/order/returns";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import {
  findStaffReturn,
  listStaffReturnNotes,
  readStaffReturnPage,
} from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import {
  panelCollectionQuery,
  type CollectionPageParams,
} from "@/lib/presentation/http/panelCollectionQueries";
import { staffReturnCollectionRules } from "@/lib/presentation/http/panelCollectionRules";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import ReturnEvidenceLinks from "@/lib/presentation/ui/features/returns/ReturnEvidenceLinks";
import AdminReturnActions from "./AdminReturnActions";
import AdminReturnNotes from "./AdminReturnNotes";
import AdminReturnsUI from "./AdminReturnsUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function AdminReturnsPage({
  searchParams,
}: {
  searchParams: Promise<CollectionPageParams>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/returns");
  const labels = getDictionary();
  const query = panelCollectionQuery(
    await searchParams,
    staffReturnCollectionRules,
  );
  const { rows: pageItems, pagination } = await readStaffReturnPage(query);
  const notesByReturn = Map.groupBy(
    await listStaffReturnNotes(pageItems.map((item) => item.id)),
    (note) => note.returnId,
  );
  return (
    <AdminReturnsUI
      items={pageItems.map((item) =>
        toAdminReturnView(item, notesByReturn.get(item.id) ?? [], labels),
      )}
      statuses={labels.returns.status}
      collection={{ query: { ...query, page: pagination.page }, pagination }}
      translations={{ ...labels.returns, order: labels.orders.order }}
    />
  );
}

function toAdminReturnView(
  item: CustomerReturn,
  notes: Awaited<ReturnType<typeof listStaffReturnNotes>>,
  labels: ReturnType<typeof getDictionary>,
) {
  const actions: StaffReturnAction[] = STAFF_RETURN_STATUSES.filter(
    (status) => staffReturnPreviousStatus[status] === item.status,
  );
  if (item.status === "received") actions.push("refund_to_wallet");
  return {
    id: item.id,
    staffNotes: (
      <AdminReturnNotes
        returnId={item.id}
        notes={notes.map((note) => ({
          id: note.id,
          author: note.author,
          note: note.note,
          date: faDateTimeFormatter.format(note.createdAt),
        }))}
      />
    ),
    orderId: item.orderId,
    orderNumber: number.format(item.orderNumber),
    productName: item.productName,
    quantity: number.format(item.quantity),
    reason: item.reason,
    description: item.description,
    status: labels.returns.status[item.status],
    statusKey: item.status,
    evidence: (
      <>
        <ReturnEvidenceLinks
          label={labels.returns.evidence}
          links={item.evidenceIds.map((id, index) => ({
            href: `/api/store/customer/returns/${item.id}/evidence/${id}`,
            label: `${labels.returns.evidence} ${number.format(index + 1)}`,
          }))}
        />
      </>
    ),
    walletRefund:
      item.walletRefundToman === null
        ? undefined
        : `${number.format(BigInt(item.walletRefundToman))} ${labels.store.toman}`,
    date: faDateTimeFormatter.format(item.createdAt),
    actions: actions.length ? (
      <AdminReturnActions key={item.status} id={item.id} actions={actions} />
    ) : null,
  };
}

export async function AdminReturnDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/returns");
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const item = await findStaffReturn(id);
  if (!item) notFound();
  const notes = await listStaffReturnNotes([item.id]);
  const labels = getDictionary();

  return (
    <AdminReturnsUI
      items={[toAdminReturnView(item, notes, labels)]}
      detail
      translations={{ ...labels.returns, order: labels.orders.order }}
    />
  );
}
