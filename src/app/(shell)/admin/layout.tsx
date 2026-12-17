import { Suspense, type ReactNode } from "react";
import AdminFormBoundary from "@/lib/presentation/ui/layout/AdminNavigation/AdminFormBoundary";
import AdminNavigation from "@/lib/presentation/ui/layout/AdminNavigation/AdminNavigation";
import AppHeader from "@/lib/presentation/ui/layout/AppHeader/AppHeader";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div
      data-admin-shell
      className="grid min-w-0 flex-1 items-start md:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <Suspense fallback={null}>
        <AdminNavigation account={<AppHeader placement="sidebar" />} />
      </Suspense>
      <AdminFormBoundary>{children}</AdminFormBoundary>
    </div>
  );
}
