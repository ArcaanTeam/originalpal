"use client";

import { usePathname } from "next/navigation";
import AppHeader from "@/lib/presentation/ui/layout/AppHeader/AppHeader";
import { AuthSessionBootstrap } from "./AuthSessionBootstrap";
import { AuthSessionRedirectGuard } from "./AuthSessionRedirectGuard";

export default function StaffSessionChrome() {
  const pathname = usePathname();

  if (pathname === "/store" || pathname.startsWith("/store/")) return null;

  return (
    <>
      <AuthSessionBootstrap />
      <AuthSessionRedirectGuard />
      <AppHeader />
    </>
  );
}
