"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDeferredValue, useState } from "react";
import { initialCollectionQuery } from "@/lib/application/collection/collection";
import type { CatalogProductDetails } from "@/lib/application/port/productCatalogDetails";
import { isLocalProductImage } from "@/lib/domain/product/localImage";
import useGetAdminProduct from "@/lib/presentation/data/feature/product/useGetAdminProduct";
import useGetAdminProducts, {
  type AdminProductDto,
} from "@/lib/presentation/data/feature/product/useGetAdminProducts";
import useSaveAdminProduct from "@/lib/presentation/data/feature/product/useSaveAdminProduct";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { LoadingIndicator } from "@/lib/presentation/ui/components/ui/loading-indicator";
import ProductDetailUI from "@/lib/presentation/ui/features/commerce/ProductDetailUI";
import StoreProductGallery from "@/lib/presentation/ui/features/commerce/StoreProductGallery";
import {
  showSuccessToast,
  showWarningToast,
} from "@/lib/presentation/ui/feedback/show-feedback";
import AdminProductsUI, { ProductFormUI, type ProductFormView } from "./index";

const dictionary = getDictionary();
const labels = dictionary.products;
const priceFormatter = new Intl.NumberFormat("fa-IR");
const statusLabels = {
  Draft: labels.draft,
  Published: labels.published,
  Archived: labels.archived,
};
const statusOptions = Object.entries(statusLabels).map(([value, label]) => ({
  value,
  label,
}));

function AdminProductsList() {
  const [query, setQuery] = useState(initialCollectionQuery);
  const deferred = useDeferredValue(query);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { products, succeed, retry, pagination, pending } =
    useGetAdminProducts(deferred);
  return (
    <AdminProductsUI
      translations={labels}
      remote={
        pagination
          ? {
              query,
              pagination,
              pending: pending || deferred !== query,
              onChange: setQuery,
            }
          : undefined
      }
      statusOptions={statusOptions}
      rows={products.map((product) => ({
        id: product.id,
        displayId: product.display_id,
        name: product.name,
        sku: product.sku,
        slug: product.slug,
        price: priceFormatter.format(product.price_toman),
        rawPrice: product.price_toman,
        status: statusLabels[product.status],
        statusKey: product.status,
        editHref: `/admin/products/${encodeURIComponent(product.id)}/edit`,
      }))}
      succeed={succeed}
      onClickRetry={retry}
      removingId={removingId}
      onRemove={async ({ id, name }) => {
        if (
          !window.confirm(
            `محصول «${name}» حذف شود؟ اگر سابقهٔ مرتبط داشته باشد، بایگانی می‌شود.`,
          )
        )
          return;
        setRemovingId(id);
        try {
          const response = await fetch(
            `/api/admin/products/${encodeURIComponent(id)}`,
            { method: "DELETE" },
          );
          if (!response.ok) throw new Error("Product removal failed");
          const { result } = (await response.json()) as { result: string };
          retry();
          showSuccessToast(
            result === "archived" ? "محصول بایگانی شد." : "محصول حذف شد.",
          );
        } catch {
          showWarningToast("حذف محصول انجام نشد.");
        } finally {
          setRemovingId(null);
        }
      }}
    />
  );
}

function AdminProductEditor({
  product,
  embedded,
}: {
  product?: AdminProductDto;
  embedded?: boolean;
}) {
  const router = useRouter();
  const [original, setOriginal] = useState(product);
  const { save, isSaving, errorReason, reset } = useSaveAdminProduct(original);
  const [invalid, setInvalid] = useState(false);

  async function submit(values: ProductFormView) {
    reset();
    const name = values.name.trim();
    const sku = values.sku.trim();
    const slug = values.slug.trim().toLowerCase();
    const digits = values.price
      .trim()
      .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
      .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
    const price = Number(digits);
    const imageUrl = values.imageUrl.trim();
    const imageAlt = values.imageAlt.trim();
    const image =
      imageUrl || imageAlt ? { url: imageUrl, alt: imageAlt } : null;
    const invalidForm =
      !name ||
      !sku ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      !/^\d+$/.test(digits) ||
      !Number.isSafeInteger(price) ||
      Boolean(
        image &&
        ((!/^https:\/\//i.test(image.url) && !isLocalProductImage(image.url)) ||
          !image.alt),
      );
    setInvalid(invalidForm);
    if (invalidForm) return;

    try {
      const saved = await save({
        name,
        sku,
        slug,
        price_toman: price,
        description: values.description.trim(),
        ...((original || image) && { image }),
        status:
          original && values.status === "Published"
            ? "Published"
            : original && values.status === "Archived"
              ? "Archived"
              : "Draft",
      });
      if (embedded && original) {
        setOriginal(saved);
        showSuccessToast("اطلاعات پایه ذخیره شد.");
        return;
      }
      router.push(
        original
          ? "/admin/products"
          : `/admin/products/${encodeURIComponent(saved.id)}/edit`,
      );
    } catch {
      return;
    }
  }

  return (
    <ProductFormUI
      translations={labels}
      isSaving={isSaving}
      title={
        original?.display_id
          ? labels.edit +
            " · شناسه محصول " +
            original.display_id.toLocaleString("fa-IR", { useGrouping: false })
          : original
            ? labels.edit
            : labels.create
      }
      saveLabel={original ? labels.saveChanges : labels.save}
      initialValues={
        original && {
          name: original.name,
          sku: original.sku,
          slug: original.slug,
          price: String(original.price_toman),
          description: original.description,
          imageUrl: original.image?.url ?? "",
          imageAlt: original.image?.alt ?? "",
          status: original.status,
        }
      }
      statusOptions={original ? statusOptions : undefined}
      error={
        invalid
          ? labels.invalidForm
          : errorReason &&
            (dictionary.errors.reasons[errorReason] || labels.saveError)
      }
      onSubmit={submit}
    />
  );
}

type CatalogPreview = Pick<
  CatalogProductDetails,
  "gallery" | "specifications" | "variants"
> & { brand?: string };

function AdminProductDetails({
  productId,
  mode,
  catalogPreview,
  embedded,
}: {
  catalogPreview?: CatalogPreview;
  productId: string;
  mode: "edit" | "preview";
  embedded?: boolean;
}) {
  const { product, isLoading, notFound, retry } = useGetAdminProduct(productId);
  if (product && mode === "preview") {
    const images = [
      ...new Map(
        [
          ...(product.image ? [product.image] : []),
          ...(catalogPreview?.gallery ?? []),
        ].map((image) => [image.url, image]),
      ).values(),
    ];
    return (
      <ProductDetailUI
        translations={dictionary.store}
        backHref={`/admin/products/${encodeURIComponent(productId)}/edit`}
        backLabel={labels.backToEdit}
        gallery={
          images.length ? <StoreProductGallery images={images} /> : undefined
        }
        brandLink={
          catalogPreview?.brand && (
            <p className="text-sm font-semibold text-[#087e68]">
              {catalogPreview.brand}
            </p>
          )
        }
        specifications={
          catalogPreview && (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {catalogPreview.specifications.length > 0 && (
                <section
                  className="rounded-xl border bg-white p-4"
                  aria-label="ویژگی‌های محصول"
                >
                  <h2 className="font-bold">ویژگی‌های محصول</h2>
                  <dl className="mt-3 space-y-3">
                    {catalogPreview.specifications.map(
                      ({ key, label, value }) => (
                        <div key={key} className="grid gap-1">
                          <dt className="text-sm text-[#68756e]">{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ),
                    )}
                  </dl>
                </section>
              )}
              {catalogPreview.variants.length > 0 && (
                <section
                  className="rounded-xl border bg-white p-4"
                  aria-label="مدل‌ها و قیمت‌ها"
                >
                  <h2 className="font-bold">مدل‌ها و قیمت‌ها</h2>
                  <ul className="mt-3 space-y-3">
                    {catalogPreview.variants.map(
                      ({ sku, optionLabel, priceToman }) => (
                        <li
                          key={sku}
                          className="flex flex-wrap justify-between gap-2"
                        >
                          <span>
                            {optionLabel} · <bdi>{sku}</bdi>
                          </span>
                          <span>
                            {priceFormatter.format(priceToman)}{" "}
                            {dictionary.store.toman}
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                </section>
              )}
            </div>
          )
        }
        previewNotice={`${labels.savedPreview} · ${statusLabels[product.status]}`}
        product={{
          name: product.name,
          sku: product.sku,
          description: product.description,
          image: product.image ?? undefined,
          priceLabel: `${priceFormatter.format(product.price_toman)} ${dictionary.store.toman}`,
        }}
      />
    );
  }
  if (product)
    return (
      <AdminProductEditor
        key={productId}
        product={product}
        embedded={embedded}
      />
    );
  if (isLoading) return <LoadingIndicator label={labels.loading} />;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <Link href="/admin/products" className="w-fit text-brand hover:underline">
        {labels.back}
      </Link>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4">
        <p role="alert">{notFound ? labels.notFound : labels.editLoadError}</p>
        {!notFound && (
          <Button variant="outline" onClick={retry}>
            {labels.retry}
          </Button>
        )}
      </div>
    </div>
  );
}

type AdminProductsPageProps =
  | { mode: "list" | "create" }
  | {
      mode: "edit" | "preview";
      embedded?: boolean;
      productId: string;
      catalogPreview?: CatalogPreview;
    };

export default function AdminProductsPage(props: AdminProductsPageProps) {
  if (props.mode === "edit" && props.embedded) {
    return (
      <AdminProductDetails mode="edit" productId={props.productId} embedded />
    );
  }
  if (props.mode === "preview") {
    return (
      <AdminProductDetails
        mode="preview"
        productId={props.productId}
        catalogPreview={props.catalogPreview}
      />
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      {props.mode === "list" && <AdminProductsList />}
      {props.mode === "create" && <AdminProductEditor />}
      {props.mode === "edit" && (
        <AdminProductDetails mode="edit" productId={props.productId} />
      )}
    </main>
  );
}
