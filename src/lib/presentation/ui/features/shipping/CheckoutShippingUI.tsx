import Link from "next/link";
import type { ReactNode } from "react";
import CheckoutProgress from "@/lib/presentation/ui/features/order/CheckoutProgress";

export interface ShippingMethodView {
  id: string;
  label: string;
  price: string;
  total: string;
  discount?: string;
  eta: string;
}

interface Props {
  translations: Record<
    | "title"
    | "cart"
    | "signInForAddresses"
    | "province"
    | "city"
    | "quote"
    | "loading"
    | "empty"
    | "shippingPrice"
    | "payable",
    string
  >;
  methods: ShippingMethodView[] | undefined;
  selectedAddress?: { province: string; city: string };
  signInHref?: string;
  savedAddresses: { id: string; label: string }[];
  selectedAddressId: string;
  onSelectAddress(id: string): void;
  orderForm?: ReactNode;
  error: string | null;
  pending: boolean;
  onChange: () => void;
  onQuote: (destination: {
    province: string;
    city: string;
    couponCode?: string;
  }) => void;
}

export default function CheckoutShippingUI({
  translations: t,
  methods,
  selectedAddress,
  savedAddresses,
  signInHref,
  selectedAddressId,
  onSelectAddress,
  orderForm,
  error,
  pending,
  onChange,
  onQuote,
}: Props) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-4xl space-y-5">
        <Link
          href="/store/cart"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {t.cart}
        </Link>
        <CheckoutProgress current="shipping" />
        <h1 className="text-2xl font-black">{t.title}</h1>
        {signInHref && (
          <Link
            href={signInHref}
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dce9e1] bg-white px-3 text-sm font-semibold text-[#087e68] hover:underline"
          >
            {t.signInForAddresses}
          </Link>
        )}
        {savedAddresses.length > 0 && (
          <label className="grid gap-2 text-sm">
            نشانی ذخیره‌شده
            <select
              value={selectedAddressId}
              onChange={(event) => onSelectAddress(event.currentTarget.value)}
              disabled={pending}
              className="min-h-11 rounded-md border bg-white px-3"
            >
              <option value="">نشانی جدید</option>
              {savedAddresses.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        )}
        <form
          key={selectedAddressId}
          className="rounded-xl border border-[#eeece7] bg-white p-4"
          onChange={onChange}
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            onQuote({
              province: String(data.get("province") ?? "").trim(),
              city: String(data.get("city") ?? "").trim(),
              couponCode:
                String(data.get("couponCode") ?? "").trim() || undefined,
            });
          }}
        >
          <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              {t.province}
              <input
                name="province"
                defaultValue={selectedAddress?.province}
                required
                maxLength={80}
                className="min-h-11 rounded-md border px-3"
              />
            </label>
            <label className="grid gap-2 text-sm">
              {t.city}
              <input
                name="city"
                defaultValue={selectedAddress?.city}
                required
                maxLength={80}
                className="min-h-11 rounded-md border px-3"
              />
            </label>
            <label className="grid gap-2 text-sm">
              کد تخفیف
              <input
                name="couponCode"
                maxLength={80}
                dir="ltr"
                className="min-h-11 rounded-md border px-3"
              />
            </label>
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 justify-self-start rounded-lg bg-[#087e68] px-4 text-sm font-bold text-white disabled:opacity-60"
            >
              {pending ? t.loading : t.quote}
            </button>
          </fieldset>
        </form>
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-white p-4 text-sm text-red-800"
          >
            {error}
          </p>
        )}
        {methods?.length === 0 && (
          <p className="rounded-xl border border-[#eeece7] bg-white p-4">
            {t.empty}
          </p>
        )}
        {!!methods?.length && (
          <ul className="grid gap-3 sm:grid-cols-2" aria-live="polite">
            {methods.map((method) => (
              <li
                key={method.id}
                className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-4"
              >
                <h2 className="font-bold">{method.label}</h2>
                <p className="text-sm text-[#5e675e]">{method.eta}</p>
                <p className="text-sm">
                  {t.shippingPrice} · {method.price}
                </p>
                {method.discount && (
                  <p className="text-sm">تخفیف · {method.discount}</p>
                )}
                <p className="text-sm font-semibold">
                  {t.payable} · {method.total}
                </p>
              </li>
            ))}
          </ul>
        )}
        {orderForm}
      </div>
    </main>
  );
}
