import type { StorefrontFooter } from "@/lib/domain/content/storefrontFooter";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

export function defaultFooter(
  pages: { slug: string; title: string }[],
): StorefrontFooter {
  const labels = getDictionary();
  return {
    social: [],
    groups: [
      {
        id: "customer",
        title: "خدمات مشتریان",
        links: [
          {
            id: "contact",
            href: "/store/contact",
            label: labels.contact.title,
          },
          { id: "faq", href: "/store/faq", label: labels.faq.title },
          {
            id: "orders",
            href: "/store/account/orders",
            label: labels.orders.customerTitle,
          },
          {
            id: "returns",
            href: "/store/account/returns",
            label: labels.returns.title,
          },
        ],
      },
      {
        id: "shopping",
        title: "خرید از اورجینال‌پل",
        links: [
          {
            id: "categories",
            href: "/store/categories",
            label: labels.category.title,
          },
          { id: "deals", href: "/store/deals", label: labels.store.deals },
          {
            id: "wishlist",
            href: "/store/account/wishlist",
            label: "علاقه‌مندی‌ها",
          },
          {
            id: "magazine",
            href: "/store/magazine",
            label: labels.magazine.title,
          },
          ...pages.map((page) => ({
            id: `page-${page.slug}`,
            href: `/store/pages/${encodeURIComponent(page.slug)}`,
            label: page.title,
          })),
        ],
      },
    ],
  };
}
