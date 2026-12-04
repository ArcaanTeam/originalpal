import { Suspense, type ReactNode } from "react";
import AdminNavigation from "@/lib/presentation/ui/layout/AdminNavigation/AdminNavigation";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-w-0 flex-1 items-start md:grid-cols-[13rem_minmax(0,1fr)]">
      <Suspense fallback={null}>
        <AdminNavigation />
      </Suspense>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
