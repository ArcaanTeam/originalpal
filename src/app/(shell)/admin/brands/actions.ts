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
    if (deleting)
      await adminProductCatalogDetails.deleteBrand(parsed.data.slug, session);
    else await adminProductCatalogDetails.saveBrand(parsed.data, session);
  } catch {
    return deleting
      ? "برند حذف نشد. اگر محصولی به این برند وابسته است، ابتدا برند آن محصول را تغییر دهید."
      : "ذخیرهٔ برند انجام نشد. دوباره تلاش کنید.";
  }
  revalidatePath("/admin/brands");
  revalidatePath("/store");
  return deleting ? "برند حذف شد." : "برند ذخیره شد.";
}
