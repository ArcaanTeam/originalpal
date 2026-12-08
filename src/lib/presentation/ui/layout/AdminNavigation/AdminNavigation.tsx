"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, ShoppingBag } from "lucide-react";
import { useAuthSession } from "@/lib/presentation/ui/auth/use-auth-session";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/lib/presentation/ui/components/ui/sheet";
import AdminNavigationUI from "./AdminNavigationUI";
import { getAdminNavigation } from "./adminNavigation";

export default function AdminNavigation({
  mobile = false,
}: {
  mobile?: boolean;
}) {
  const { user } = useAuthSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const groups = getAdminNavigation(user?.permissions ?? []);
  if (!groups.length) return null;

  if (mobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label="منوی مدیریت"
          render={
            <Button
              type="button"
              variant="ghost"
              className="size-11 shrink-0"
            />
          }
        >
          <Menu aria-hidden="true" />
        </SheetTrigger>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="z-[70] gap-3 overflow-y-auto p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <SheetTitle>مدیریت اورجینال‌پل</SheetTitle>
            <SheetClose render={<Button variant="ghost" />}>بستن</SheetClose>
          </div>
          <AdminNavigationUI
            groups={groups}
            pathname={pathname}
            onNavigate={() => setOpen(false)}
          />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside className="sticky top-4 hidden max-h-[calc(100svh-2rem)] overflow-y-auto border-e bg-card p-4 md:block">
      <Link
        href="/admin/dashboard"
        className="mb-6 flex items-center gap-2 rounded-lg px-2 py-2 font-black"
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#087e68] text-white">
          <ShoppingBag size={18} aria-hidden="true" />
        </span>
        <span>
          اورجینال‌پل{" "}
          <span className="text-xs font-medium text-muted-foreground">
            مدیریت
          </span>
        </span>
      </Link>
      <AdminNavigationUI groups={groups} pathname={pathname} />
    </aside>
  );
}
