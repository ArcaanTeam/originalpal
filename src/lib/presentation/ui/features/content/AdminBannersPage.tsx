import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { listStorefrontBanners } from "@/lib/infrastructure/persistence/content/adminStorefrontBanners";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { CollectionTable } from "@/lib/presentation/ui/components/ui/collection-table";
import { BannerDelete, BannerEditor } from "./BannerForm";
import BannerForm from "./BannerForm";

export default async function AdminBannersPage({
  save,
  remove,
}: {
  remove(form: FormData): Promise<void>;
  save(previous: string, form: FormData): Promise<string>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/banners");
  const banners = await listStorefrontBanners();
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-bold">بنرهای صفحهٔ اصلی</h1>
      <details className="space-y-3">
        <summary className="cursor-pointer font-semibold text-brand">
          افزودن بنر
        </summary>
        <BannerForm save={save} />
      </details>
      <CollectionTable
        label="بنرها"
        columns={[
          { key: "title", label: "عنوان", searchable: true, sortable: true },
          { key: "device", label: "دستگاه" },
          { key: "position", label: "ترتیب", sortable: true },
          {
            key: "enabled",
            label: "فعال",
            options: [
              { value: "active", label: "فعال" },
              { value: "inactive", label: "غیرفعال" },
            ],
          },
          { key: "edit", label: "عملیات" },
        ]}
        rows={banners.map((banner) => ({
          id: banner.id,
          values: {
            title: banner.title,
            position: banner.position,
            device:
              banner.device === "mobile"
                ? "موبایل"
                : banner.device === "desktop"
                  ? "دسکتاپ"
                  : "دسکتاپ و موبایل",
            enabled: banner.enabled ? "active" : "inactive",
          },
          cells: {
            enabled: banner.enabled ? "فعال" : "غیرفعال",
            edit: (
              <div className="flex flex-wrap items-center gap-3">
                <BannerEditor initial={banner} save={save} />
                <BannerDelete
                  id={banner.id}
                  title={banner.title}
                  remove={remove}
                />
              </div>
            ),
          },
        }))}
      />
    </main>
  );
}
