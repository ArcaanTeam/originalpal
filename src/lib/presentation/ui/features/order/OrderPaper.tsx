import Image from "next/image";
import type { AdminOrderDetail } from "@/lib/application/port/order";
import type { ShippingAddressSnapshot } from "@/lib/domain/order/order";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";
import styles from "./OrderPaper.module.css";

const sender = {
  address:
    "همدان، میدان آرامگاه بوعلی سینا، خیابان بوعلی سینای جنوبی، کوچه پردیس (کوچه پست مرکزی)، ابتدای کوچه هنر، ساختمان کاسپین، پلاک ۱۹، طبقه چهارم، واحد ۴",
  postalCode: "6515698474",
  mobile: "09120387302",
  box: "387447-107108",
};
function Recipient({ address: a }: { address: ShippingAddressSnapshot }) {
  return (
    <div>
      <p>
        <strong>گیرنده</strong> · <bdi>{a.recipient}</bdi>
      </p>
      <p>{[a.province, a.city, a.addressLine].join("، ")}</p>
      <p>
        کد پستی <bdi dir="ltr">{a.postalCode}</bdi> · موبایل{" "}
        <bdi dir="ltr">{a.mobile}</bdi>
      </p>
    </div>
  );
}
function Phones() {
  return (
    <>
      تلفن <bdi dir="ltr">021-26322348</bdi> · <bdi dir="ltr">081-38263633</bdi>
    </>
  );
}
export function ShippingLabel({
  address,
  tipax,
}: {
  address: ShippingAddressSnapshot;
  tipax: boolean;
}) {
  return (
    <article dir="rtl" className={`${styles.paper} ${styles.labels}`}>
      {Array.from({ length: tipax ? 2 : 1 }, (_, i) => (
        <section key={i}>
          <Recipient address={address} />
          <div>
            <strong>فرستنده · اورجینال پَل</strong>
            {tipax ? (
              <>
                <p>
                  همدان · صندوق پستی تیپاکس <bdi dir="ltr">{sender.box}</bdi>
                </p>
                <p>
                  <Phones />
                </p>
              </>
            ) : (
              <>
                <p>{sender.address}</p>
                <p>
                  کد پستی <bdi dir="ltr">{sender.postalCode}</bdi>
                </p>
              </>
            )}
            <p>
              موبایل <bdi dir="ltr">{sender.mobile}</bdi>
            </p>
          </div>
        </section>
      ))}
    </article>
  );
}
const fmt = new Intl.NumberFormat("fa-IR");
const amount = (value: string | number | bigint) => fmt.format(BigInt(value));
type InvoiceOrder = Pick<
  AdminOrderDetail,
  | "number"
  | "createdAt"
  | "address"
  | "shipping"
  | "lines"
  | "itemsTotalToman"
  | "discountToman"
  | "payableToman"
>;
export function Invoice({
  order,
  reference,
}: {
  order: InvoiceOrder;
  reference?: string;
}) {
  return (
    <article dir="rtl" className={styles.paper}>
      <header>
        <div>
          <strong>اورجینال پَل · ORIGINALPAL</strong>
          <h2>فاکتور فروش</h2>
        </div>
        <div>
          شماره سفارش{" "}
          {order.number.toLocaleString("fa-IR", { useGrouping: false })}
          <p>{faDateTimeFormatter.format(order.createdAt)}</p>
        </div>
      </header>
      <Recipient address={order.address} />
      <table>
        <thead>
          <tr>
            {[
              "ردیف",
              "کد محصول",
              "نام محصول",
              "تعداد",
              "سایز / مدل",
              "مبلغ واحد",
              "مبلغ کل",
              "تصویر",
            ].map((label) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.lines.map((line, i) => (
            <tr key={line.variantId}>
              <td>{amount(i + 1)}</td>
              <td>
                <bdi>{line.sku || line.slug}</bdi>
              </td>
              <td>{line.name}</td>
              <td>{amount(line.quantity)}</td>
              <td>{line.optionLabel || "—"}</td>
              <td>{amount(line.priceToman)}</td>
              <td>{amount(BigInt(line.priceToman) * BigInt(line.quantity))}</td>
              <td>
                {line.imageUrl && (
                  <Image
                    src={line.imageUrl}
                    alt=""
                    unoptimized
                    loading="eager"
                    width={44}
                    height={44}
                  />
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <section>
        <p>
          جمع کالاها ·{" "}
          {amount(order.lines.reduce((sum, line) => sum + line.quantity, 0))}{" "}
          عدد <b>{amount(order.itemsTotalToman)}</b>
        </p>
        <p>
          ارسال · {order.shipping.label}{" "}
          <b>{amount(order.shipping.priceToman)}</b>
        </p>
        <p>
          تخفیف سفارش <b>{amount(order.discountToman ?? 0)}</b>
        </p>
        <p>
          <strong>مبلغ نهایی (تومان)</strong>{" "}
          <b>{amount(order.payableToman)}</b>
        </p>
      </section>
      {reference && (
        <p>
          شناسه پرداخت · <bdi>{reference}</bdi>
        </p>
      )}
      <div className={styles.stamp}>مهر و امضای فروشگاه</div>
      <footer>
        اورجینال پَل · {sender.address} · کد پستی <bdi>{sender.postalCode}</bdi>
        <p>
          <Phones /> · <bdi>info@originalpal.com</bdi> ·{" "}
          <bdi>www.originalpal.com</bdi>
        </p>
      </footer>
    </article>
  );
}
