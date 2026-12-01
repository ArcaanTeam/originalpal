import Link from "next/link";
import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import CheckoutProgress from "@/lib/presentation/ui/features/order/CheckoutProgress";

export interface CartLineView {
  id: string;
  name: string;
  href: string | null;
  quantity: number;
  unitPrice: string | null;
  total: string | null;
  warning: string | null;
}

interface Props {
  lines: CartLineView[];
  subtotal: string;
  pending: boolean;
  translations: Record<
    | "title"
    | "back"
    | "empty"
    | "quantity"
    | "save"
    | "remove"
    | "subtotal"
    | "quoteShipping"
    | "estimated"
    | "startShopping"
    | "emptyDescription"
    | "signIn",
    string
  >;
  recommendations?: ReactNode;
  signInHref?: string;
  onSet: (id: string, quantity: number) => void;
}

export default function StoreCartUI({
  lines,
  subtotal,
  pending,
  translations: t,
  onSet,
  recommendations,
  signInHref,
}: Props) {
  return (
    <main className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]">
      <div className="mx-auto max-w-5xl space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {t.back}
        </Link>
        {!!lines.length && <CheckoutProgress current="cart" />}
        <h1 className="text-2xl font-black">{t.title}</h1>
        {lines.length === 0 ? (
          <>
            <section
              aria-labelledby="cart-empty-title"
              className="grid justify-items-center gap-4 rounded-xl border border-[#eeece7] bg-white px-5 py-10 text-center md:py-14"
            >
              <ShoppingBag
                aria-hidden="true"
                className="size-12 rounded-xl bg-[#e6f4ee] p-3 text-[#087e68]"
              />
              <h2 id="cart-empty-title" className="text-xl font-black">
                {t.empty}
              </h2>
              <p className="text-sm text-[#5e675e]">{t.emptyDescription}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/store/products"
                  className="inline-flex min-h-11 items-center rounded-lg bg-[#087e68] px-5 font-semibold text-white hover:bg-[#076957]"
                >
                  {t.startShopping}
                </Link>
                {signInHref && (
                  <Link
                    href={signInHref}
                    className="inline-flex min-h-11 items-center rounded-lg border border-[#087e68] px-5 font-semibold text-[#087e68] hover:underline"
                  >
                    {t.signIn}
                  </Link>
                )}
              </div>
            </section>
            {recommendations}
          </>
        ) : (
          <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
            <ul className="divide-y rounded-xl border border-[#eeece7] bg-white">
              {lines.map((line) => (
                <li key={line.id} className="space-y-3 p-4">
                  <div className="flex flex-wrap justify-between gap-2">
                    <h2 className="font-bold">
                      {line.href ? (
                        <Link href={line.href} className="hover:underline">
                          {line.name}
                        </Link>
                      ) : (
                        line.name
                      )}
                    </h2>
                    {line.total && (
                      <p className="font-semibold">{line.total}</p>
                    )}
                  </div>
                  {line.unitPrice && (
                    <p className="text-sm text-[#5e675e]">{line.unitPrice}</p>
                  )}
                  {line.warning && (
                    <p className="text-sm text-amber-800">{line.warning}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    {line.href && (
                      <form
                        className="flex flex-wrap items-center gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const quantity = Number(
                            new FormData(event.currentTarget).get("quantity"),
                          );
                          onSet(line.id, quantity);
                        }}
                      >
                        <label htmlFor={`qty-${line.id}`} className="text-sm">
                          {t.quantity}
                        </label>
                        <input
                          key={line.quantity}
                          id={`qty-${line.id}`}
                          name="quantity"
                          type="number"
                          min={1}
                          max={99}
                          required
                          defaultValue={line.quantity}
                          disabled={pending}
                          className="min-h-11 w-20 rounded-lg border px-2"
                        />
                        <button
                          type="submit"
                          disabled={pending}
                          className="min-h-11 rounded-lg bg-[#eff6f2] px-3 text-sm font-semibold text-[#087e68] disabled:opacity-60"
                        >
                          {t.save}
                        </button>
                      </form>
                    )}
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => onSet(line.id, 0)}
                      className="min-h-11 px-2 text-sm font-semibold text-red-700 disabled:opacity-60"
                    >
                      {t.remove}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="h-fit space-y-3 rounded-xl border border-[#eeece7] bg-white p-4">
              <h2 className="font-bold">{t.subtotal}</h2>
              <p className="text-lg font-black">{subtotal}</p>
              <p className="text-sm text-[#5e675e]">{t.estimated}</p>
              {lines.every((line) => !line.warning) && (
                <Link
                  href="/store/checkout/shipping"
                  className="inline-flex min-h-11 items-center rounded-lg bg-[#087e68] px-3 text-sm font-semibold text-white"
                >
                  {t.quoteShipping}
                </Link>
              )}
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
