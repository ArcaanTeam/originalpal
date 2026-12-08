import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import ProductWorkspaceTabs from "@/lib/presentation/ui/features/product/AdminProducts/ProductWorkspaceTabs";

async function ProductWorkspaceHeader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <header className="mb-6">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
      >
        بازگشت به محصولات
      </Link>
      <ProductWorkspaceTabs productId={id} />
    </header>
  );
}

export default function ProductWorkspaceLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <Suspense fallback={null}>
        <ProductWorkspaceHeader params={params} />
      </Suspense>
      {children}
    </div>
  );
}
