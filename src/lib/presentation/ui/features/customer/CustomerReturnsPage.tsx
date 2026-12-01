import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { returnEvidenceCountLimit } from "@/lib/application/usecase/returns/addReturnEvidence";
import {
  listCustomerReturns,
  listEligibleReturnOrders,
} from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import ReturnEvidenceLinks from "@/lib/presentation/ui/features/returns/ReturnEvidenceLinks";
import UploadReturnEvidence from "@/lib/presentation/ui/features/returns/UploadReturnEvidence";
import CustomerReturnsUI from "./CustomerReturnsUI";

const number = new Intl.NumberFormat("fa-IR");

export default async function CustomerReturnsPage() {
  await connection();
  const jar = await cookies();
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomerSession(token) : null;
  if (!customer) redirect(customerSignInHref("/store/account/returns"));

  const labels = getDictionary();
  const [rows, eligibleOrders] = await Promise.all([
    listCustomerReturns(customer.id),
    listEligibleReturnOrders(customer.id),
  ]);
  return (
    <CustomerReturnsUI
      eligibleOrders={eligibleOrders.map((order) => ({
        href: `/store/orders/${order.id}#return-section`,
        label: `${labels.orders.order} ${number.format(order.number)}`,
      }))}
      items={rows.map((row) => ({
        ...row,
        orderNumber: number.format(row.orderNumber),
        quantity: number.format(row.quantity),
        status: labels.returns.status[row.status],
        evidence: (
          <>
            <ReturnEvidenceLinks
              label={labels.returns.evidence}
              links={row.evidenceIds.map((id, index) => ({
                href: `/api/store/customer/returns/${row.id}/evidence/${id}`,
                label: `${labels.returns.evidence} ${number.format(index + 1)}`,
              }))}
            />
            {row.status === "requested" &&
              row.evidenceIds.length < returnEvidenceCountLimit && (
                <UploadReturnEvidence returnId={row.id} />
              )}
          </>
        ),
        walletRefund:
          row.walletRefundToman === null
            ? undefined
            : `${number.format(BigInt(row.walletRefundToman))} ${labels.store.toman}`,
        createdAt: faDateTimeFormatter.format(row.createdAt),
      }))}
      translations={{
        ...labels.returns,
        account: labels.customer.account,
        order: labels.orders.order,
      }}
    />
  );
}
