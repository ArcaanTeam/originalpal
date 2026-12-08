"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { RouteTabs } from "@/lib/presentation/ui/components/ui/route-tabs";

const sections = [
  { id: "edit", label: "اطلاعات پایه" },
  { id: "catalog", label: "جزئیات کاتالوگ" },
  { id: "seo", label: "تنظیمات جست‌وجو" },
  { id: "discount", label: "تخفیف" },
  { id: "preview", label: "پیش‌نمایش" },
];

export default function ProductWorkspaceTabs({
  productId,
}: {
  productId: string;
}) {
  const active = useSelectedLayoutSegment();
  const base = `/admin/products/${encodeURIComponent(productId)}`;
  return (
    <RouteTabs
      label="بخش‌های محصول"
      active={active}
      items={sections.map((section) => ({
        ...section,
        href: `${base}/${section.id}`,
      }))}
    />
  );
}
