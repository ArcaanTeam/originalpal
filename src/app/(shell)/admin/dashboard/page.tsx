import { Suspense } from "react";
import AdminDashboardPage from "@/lib/presentation/ui/features/dashboard/AdminDashboardPage";

export const metadata = { title: "داشبورد" };

export default function DashboardRoute() {
  return (
    <Suspense fallback={<p role="status">در حال بارگذاری داشبورد</p>}>
      <AdminDashboardPage />
    </Suspense>
  );
}
