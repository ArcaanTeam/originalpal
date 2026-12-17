"use server";

import { revalidatePath } from "next/cache";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { adminProductCatalogDetails } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { catalogBrandSchema } from "@/lib/presentation/http/product/catalogDetailsSchema";

export async function changeCatalogBrand(_previous: string, form: FormData) {
  const session = await getSessionFromCookies();
  assertPageRouteAccess(session, "/admin/brands");
  const position = form.get("featuredPosition");
  const parsed = catalogBrandSchema.safeParse({
    slug: String(form.get("slug") ?? "")
      .trim()
      .toLowerCase(),
    name: form.get("name"),
    featuredPosition: position === "" ? null : Number(position),
  });
  if (!parsed.success) return "اطلاعات برند را بررسی کنید.";
  const deleting = form.get("intent") === "delete";
  try {
    if (deleting) {
      const ids = await adminProductCatalogDetails.deleteBrand(
        parsed.data.slug,
        session,
      );
      if (ids.length)
        return (
          "برند حذف نشد. ابتدا برند محصولات با شناسه‌های زیر را تغییر دهید: " +
          ids
            .map((id) => id.toLocaleString("fa-IR", { useGrouping: false }))
            .join("، ")
        );
    } else await adminProductCatalogDetails.saveBrand(parsed.data, session);
  } catch {
    return deleting
      ? "حذف برند انجام نشد. دوباره تلاش کنید."
      : "ذخیرهٔ برند انجام نشد. دوباره تلاش کنید.";
  }
  revalidatePath("/admin/brands");
  revalidatePath("/store");
  return deleting ? "برند حذف شد." : "برند ذخیره شد.";
}
