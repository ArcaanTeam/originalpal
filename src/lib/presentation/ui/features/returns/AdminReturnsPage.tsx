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
  listStaffReturns,
} from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import ReturnEvidenceLinks from "@/lib/presentation/ui/features/returns/ReturnEvidenceLinks";
import AdminReturnActions from "./AdminReturnActions";
import AdminReturnNotes from "./AdminReturnNotes";
import AdminReturnsUI from "./AdminReturnsUI";

const pageSize = 25;
const number = new Intl.NumberFormat("fa-IR");

export default async function AdminReturnsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/returns");
  const query = await searchParams;
  const page =
    z.coerce
      .number()
      .int()
      .min(1)
      .max(50_000)
      .safeParse(typeof query.page === "string" ? query.page : undefined)
      .data ?? 1;
  const items = await listStaffReturns((page - 1) * pageSize, pageSize + 1);
  const pageItems = items.slice(0, pageSize);
  const notesByReturn = Map.groupBy(
    await listStaffReturnNotes(pageItems.map((item) => item.id)),
    (note) => note.returnId,
  );
  const labels = getDictionary();
  return (
    <AdminReturnsUI
      items={pageItems.map((item) =>
        toAdminReturnView(item, notesByReturn.get(item.id) ?? [], labels),
      )}
      previousHref={page > 1 ? `?page=${page - 1}` : undefined}
      nextHref={
        page < 50_000 && items.length > pageSize
          ? `?page=${page + 1}`
          : undefined
      }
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
