import { connection } from "next/server";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readCouponEditor } from "@/lib/infrastructure/persistence/pricing/adminCoupons";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import CouponForm from "./CouponForm";

export default async function AdminCouponsPage({
  change,
}: {
  change(previous: string, form: FormData): Promise<string>;
}) {
  await connection();
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/coupons");
  const { rules, productOptions, categoryOptions } = await readCouponEditor();
  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">کوپن‌های تخفیف</h1>
      {rules.map((rule) => (
        <details
          key={rule.id}
          className="space-y-2 rounded-xl border bg-card p-4"
        >
          <summary className="cursor-pointer font-semibold">
            {rule.label} · {rule.active ? "فعال" : "غیرفعال"}
          </summary>
          <CouponForm
            key={JSON.stringify(rule)}
            change={change}
            products={productOptions}
            categories={categoryOptions}
            initial={{
              ...rule,
              startsAt: rule.startsAt?.toISOString().slice(0, 16) ?? "",
              endsAt: rule.endsAt?.toISOString().slice(0, 16) ?? "",
            }}
          />
        </details>
      ))}
      <h2 className="font-semibold">ایجاد کوپن</h2>
      <CouponForm
        change={change}
        products={productOptions}
        categories={categoryOptions}
      />
    </main>
  );
}
