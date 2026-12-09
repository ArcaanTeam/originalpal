import Link from "next/link";
import { Suspense, type ReactNode } from "react";

async function ProductWorkspaceHeader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <Link
        href="/admin/products"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
      >
        بازگشت به محصولات
      </Link>
      <Link
        href={`/admin/products/${encodeURIComponent(id)}/preview`}
        className="inline-flex min-h-11 items-center rounded-lg border px-3 text-sm font-semibold"
      >
        پیش‌نمایش نسخهٔ ذخیره‌شده
      </Link>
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
