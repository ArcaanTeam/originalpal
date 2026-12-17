import { Suspense } from "react";
import StaffSessionChrome from "@/lib/presentation/ui/auth/StaffSessionChrome";
import { TooltipProvider } from "@/lib/presentation/ui/components/ui/tooltip";
import AppPageShellUI from "@/lib/presentation/ui/layout/AppPageShell";

export default function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <TooltipProvider>
      <Suspense fallback={null}>
        <StaffSessionChrome />
      </Suspense>
      <AppPageShellUI>{children}</AppPageShellUI>
    </TooltipProvider>
  );
}
