"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu } from "lucide-react";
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
    <aside className="sticky top-4 m-2 hidden max-h-[calc(100svh-2rem)] overflow-y-auto rounded-xl border bg-card p-3 md:block">
      <p className="mb-4 px-3 text-sm font-bold">مدیریت اورجینال‌پل</p>
      <AdminNavigationUI groups={groups} pathname={pathname} />
    </aside>
  );
}
