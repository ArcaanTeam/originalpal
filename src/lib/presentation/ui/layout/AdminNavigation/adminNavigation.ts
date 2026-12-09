import {
  LayoutDashboard,
  Package,
  SlidersHorizontal,
  Tag,
  FolderTree,
  Warehouse,
  ShoppingBag,
  RotateCcw,
  Truck,
  TicketPercent,
  Star,
  Headset,
  CircleHelp,
  Image,
  PanelsTopLeft,
  Mail,
  Users,
} from "lucide-react";
import { hasAnyPermission } from "@/lib/domain/auth/permission";
import { getPageRoutePermissions } from "@/lib/presentation/auth/route-permissions";

const groups = [
  {
    label: "فروشگاه",
    links: [
      { href: "/admin/dashboard", label: "پیشخوان", icon: LayoutDashboard },
      { href: "/admin/products", label: "محصولات", icon: Package },
      { href: "/admin/attributes", label: "ویژگی‌ها", icon: SlidersHorizontal },
      { href: "/admin/brands", label: "برندها", icon: Tag },
      { href: "/admin/categories", label: "دسته‌بندی‌ها", icon: FolderTree },
      { href: "/admin/inventory", label: "موجودی انبار", icon: Warehouse },
    ],
  },
  {
    label: "سفارش و مشتریان",
    links: [
      { href: "/admin/orders", label: "سفارش‌ها", icon: ShoppingBag },
      { href: "/admin/returns", label: "مرجوعی‌ها", icon: RotateCcw },
      { href: "/admin/shipping", label: "تعرفه‌های ارسال", icon: Truck },
      { href: "/admin/coupons", label: "کدهای تخفیف", icon: TicketPercent },
      { href: "/admin/reviews", label: "دیدگاه‌ها", icon: Star },
      {
        href: "/admin/support/tickets",
        label: "درخواست‌های پشتیبانی",
        icon: Headset,
      },
    ],
  },
  {
    label: "محتوا و کاربران",
    links: [
      { href: "/admin/banners", label: "بنرهای صفحهٔ اصلی", icon: Image },
      { href: "/admin/footer", label: "فوتر فروشگاه", icon: PanelsTopLeft },
      { href: "/admin/faq", label: "پرسش‌های متداول", icon: CircleHelp },
      { href: "/admin/contact", label: "پیام‌های تماس", icon: Mail },
      { href: "/admin/users", label: "کاربران پنل", icon: Users },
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
