import { Suspense, type ReactNode } from "react";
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
      <div data-admin-content className="min-w-0 p-4 md:px-8 md:py-6">
        {children}
      </div>
    </div>
  );
}
