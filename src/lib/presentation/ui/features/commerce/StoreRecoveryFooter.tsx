import Link from "next/link";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

export default function StoreRecoveryFooter() {
  const { contact, faq, magazine, orders, returns, store } = getDictionary();
  return (
    <footer className="bg-[#191e29] text-white">
      <a
        href="#store-content"
        className="grid min-h-12 place-items-center bg-[#282e3d] px-4 text-sm font-semibold hover:underline"
      >
        بازگشت به بالا
      </a>
      <nav
        aria-label="پیوندهای فروشگاه"
        className="mx-auto flex max-w-[1280px] flex-wrap gap-x-5 px-4 py-3 text-sm sm:px-7 lg:px-10"
      >
        {[
          ["/store/contact", contact.title],
          ["/store/faq", faq.title],
          ["/store/account/orders", orders.customerTitle],
          ["/store/account/returns", returns.title],
          ["/store/deals", store.deals],
          ["/store/magazine", magazine.title],
        ].map(([href, label]) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center hover:underline"
          >
            {label}
          </Link>
        ))}
      </nav>
    </footer>
  );
}
