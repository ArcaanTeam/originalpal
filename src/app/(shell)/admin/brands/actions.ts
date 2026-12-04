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
    slug: form.get("slug"),
    name: form.get("name"),
    featuredPosition: position === "" ? null : Number(position),
  });
  if (!parsed.success) return "اطلاعات برند را بررسی کنید.";
  await adminProductCatalogDetails.saveBrand(parsed.data, session);
  revalidatePath("/admin/brands");
  revalidatePath("/store");
  return "برند ذخیره شد.";
}
