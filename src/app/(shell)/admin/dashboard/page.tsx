import { Suspense } from "react";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminDashboardPage from "@/lib/presentation/ui/features/dashboard/AdminDashboardPage";

export const metadata = { title: "داشبورد" };

export default function DashboardRoute() {
  return (
    <Suspense fallback={<LoadingIndicator label="در حال بارگذاری داشبورد" />}>
      <AdminDashboardPage />
    </Suspense>
  );
}
