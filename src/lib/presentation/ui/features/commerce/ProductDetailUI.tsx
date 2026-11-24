import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";

export interface ProductDetailUIProps {
  product: {
    name: string;
    sku: string;
    description: string;
    priceLabel: string;
  };
}

export default function ProductDetailUI({
  product,
}: ProductDetailUIProps) {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#fbfbf9] px-4 py-8 text-[#263630]"
    >
      <div className="mx-auto max-w-5xl">
        <Link
          href="/store"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#087e68]"
        >
          <ArrowRight size={16} /> بازگشت به فروشگاه
        </Link>
        <article className="grid gap-8 rounded-3xl border border-[#eeece7] bg-white p-5 sm:p-8 md:grid-cols-2">
          <div className="grid min-h-64 place-items-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-50 text-[#087e68]">
            <ShoppingBag size={96} strokeWidth={1.2} />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-xs font-semibold text-[#77837c]">
              کد محصول: {product.sku}
            </p>
            <h1 className="mt-3 text-2xl font-black leading-relaxed">{product.name}</h1>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#68756e]">
              {product.description || "توضیحی برای این محصول ثبت نشده است."}
            </p>
            <p className="mt-8 text-xl font-black text-[#173a30]">
              {product.priceLabel}
            </p>
            <button
              type="button"
              disabled
              className="mt-4 flex h-11 items-center justify-center gap-2 rounded-xl bg-[#eff6f2] text-sm font-bold text-[#087e68] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <ShoppingBag size={17} /> افزودن به سبد خرید به‌زودی
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}
