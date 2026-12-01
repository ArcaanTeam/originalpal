import { Fragment } from "react";
import type { ProductSpecification } from "@/lib/application/port/product-specification";

export default function StoreProductSpecificationsUI({
  title,
  items,
}: {
  title: string;
  items: readonly ProductSpecification[];
}) {
  if (!items.length) return null;

  return (
    <section
      aria-labelledby="product-specifications"
      className="mt-6 rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8"
    >
      <h2
        id="product-specifications"
        className="scroll-mt-32 text-xl font-bold"
      >
        {title}
      </h2>
      <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] text-sm leading-7">
        {items.map(({ key, label, value }) => (
          <Fragment key={key}>
            <dt className="border-t border-[#eeece7] py-3 pe-3 font-semibold">
              {label}
            </dt>
            <dd className="border-t border-[#eeece7] py-3 break-words">
              <bdi>{value}</bdi>
            </dd>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
