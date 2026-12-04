import { hasAnyPermission } from "@/lib/domain/auth/permission";
import { getPageRoutePermissions } from "@/lib/presentation/auth/route-permissions";

const groups = [
  {
    label: "فروشگاه",
    links: [
      { href: "/admin/dashboard", label: "پیشخوان" },
      { href: "/admin/products", label: "محصولات" },
      { href: "/admin/attributes", label: "ویژگی‌ها" },
      { href: "/admin/brands", label: "برندها" },
      { href: "/admin/categories", label: "دسته‌بندی‌ها" },
      { href: "/admin/inventory", label: "موجودی انبار" },
    ],
  },
  {
    label: "سفارش و مشتریان",
    links: [
      { href: "/admin/orders", label: "سفارش‌ها" },
      { href: "/admin/returns", label: "مرجوعی‌ها" },
      { href: "/admin/shipping", label: "تعرفه‌های ارسال" },
      { href: "/admin/coupons", label: "کدهای تخفیف" },
      { href: "/admin/reviews", label: "دیدگاه‌ها" },
      { href: "/admin/support/tickets", label: "درخواست‌های پشتیبانی" },
    ],
  },
  {
    label: "محتوا و کاربران",
    links: [
      { href: "/admin/faq", label: "پرسش‌های متداول" },
      { href: "/admin/contact", label: "پیام‌های تماس" },
      { href: "/admin/users", label: "کاربران پنل" },
    ],
  },
];

export function getAdminNavigation(permissions: readonly string[]) {
  return groups
    .map(({ label, links }) => ({
      label,
      links: links.filter(({ href }) =>
        hasAnyPermission(permissions, getPageRoutePermissions(href) ?? []),
      ),
    }))
    .filter(({ links }) => links.length > 0);
}

export function activeAdminLink(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}
