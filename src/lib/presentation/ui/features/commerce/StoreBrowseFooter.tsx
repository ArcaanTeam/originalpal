import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { readStorefrontFooter } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

export default async function StoreBrowseFooter({
  newsletter,
}: {
  newsletter?: ReactNode;
}) {
  const labels = getDictionary();
  const pages = await readStorefrontFooter();
  const groups = [
    {
      title: "خدمات مشتریان",
      links: [
        { href: "/store/contact", label: labels.contact.title },
        { href: "/store/faq", label: labels.faq.title },
        { href: "/store/account/orders", label: labels.orders.customerTitle },
        { href: "/store/account/returns", label: labels.returns.title },
      ],
    },
    {
      title: "خرید از اورجینال‌پل",
      links: [
        { href: "/store/categories", label: labels.category.title },
        { href: "/store/deals", label: labels.store.deals },
        { href: "/store/account/wishlist", label: "علاقه‌مندی‌ها" },
        { href: "/store/magazine", label: labels.magazine.title },
        ...pages.map((page) => ({
          href: `/store/pages/${encodeURIComponent(page.slug)}`,
          label: page.title,
        })),
      ],
    },
  ];

  return (
    <footer className="border-t border-[#eeece7] bg-white">
      <div className="mx-auto flex max-w-[1280px] justify-end px-4 py-3 sm:px-7 lg:px-10">
        <a
          href="#store-content"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dce9e1] px-4 text-sm font-semibold text-[#087e68]"
        >
          بازگشت به بالا <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
      {newsletter}
      <div className="mx-auto grid max-w-[1280px] gap-5 px-4 py-6 sm:grid-cols-3 sm:px-7 lg:px-10">
        {groups.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="font-bold text-[#34433d]">{title}</p>
            <ul className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center text-sm text-[#145b4e] hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="self-end text-xs text-[#56625d]">
          © تمامی حقوق برای اورجینال‌پل محفوظ است.
        </p>
      </div>
    </footer>
  );
}
