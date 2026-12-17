import { Suspense } from "react";
import StaffSessionChrome from "@/lib/presentation/ui/auth/StaffSessionChrome";
import AppPageShellUI from "@/lib/presentation/ui/layout/AppPageShell";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Suspense fallback={null}>
        <StaffSessionChrome />
      </Suspense>
      <AppPageShellUI variant="bare">{children}</AppPageShellUI>
    </>
  );
}
