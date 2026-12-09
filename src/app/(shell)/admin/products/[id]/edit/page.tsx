import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import AdminProductDiscountPage from "@/lib/presentation/ui/features/pricing/AdminProductDiscountPage";
import AdminProductCatalogPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductCatalogPage";
import AdminProductSeoPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductSeoPage";
import AdminProductsPage from "@/lib/presentation/ui/features/product/AdminProducts/AdminProductsPage";
import { changeCatalogDetails } from "../catalog/actions";
import { changeDiscount } from "../discount/actions";
import { changeProductSeo } from "../seo/actions";

type Props = { params: Promise<{ id: string }> };

const sections = [
  ["product-basics", "اطلاعات پایه"],
  ["catalog-details", "جزئیات کاتالوگ"],
  ["search-settings", "تنظیمات جست‌وجو"],
  ["product-discount", "تخفیف"],
] as const;

async function EditProduct({ params }: Props) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  return (
    <main className="space-y-8">
      <nav aria-label="بخش‌های فرم محصول" className="flex flex-wrap gap-2">
        {sections.map(([key, title]) => (
          <a
            key={key}
            href={`#${key}`}
            className="inline-flex min-h-10 items-center rounded-lg border px-3 text-sm text-brand"
          >
            {title}
          </a>
        ))}
      </nav>
      <section id="product-basics" className="scroll-mt-20 space-y-3">
        <AdminProductsPage mode="edit" productId={id} embedded />
      </section>
      <div id="catalog-details" className="scroll-mt-20">
        <AdminProductCatalogPage
          params={params}
          change={changeCatalogDetails}
        />
      </div>
      <div id="search-settings" className="scroll-mt-20">
        <AdminProductSeoPage params={params} change={changeProductSeo} />
      </div>
      <div id="product-discount" className="scroll-mt-20">
        <AdminProductDiscountPage params={params} change={changeDiscount} />
      </div>
    </main>
  );
}

export default function EditProductPage(props: Props) {
  return (
    <Suspense
      fallback={<LoadingIndicator label={getDictionary().products.loading} />}
    >
      <EditProduct {...props} />
    </Suspense>
  );
}
