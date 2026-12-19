"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isBannerVideo } from "@/lib/domain/product/bannerVideo";
import { isLocalProductImage } from "@/lib/domain/product/localImage";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import {
  deleteStorefrontBanner,
  saveStorefrontBanner,
} from "@/lib/infrastructure/persistence/content/adminStorefrontBanners";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";

const text = (max: number) => z.string().trim().min(1).max(max);
const schema = z.object({
  id: z.union([z.uuid(), z.literal("")]),
  title: text(160),
  description: text(300),
  href: text(500).refine(
    (value) => /^\/store(?:[/?#]|$)/.test(value) && !value.includes("\\"),
  ),
  actionLabel: text(80),
  imageUrl: z
    .string()
    .max(2048)
    .refine(
      (value) => !value || isLocalProductImage(value) || isBannerVideo(value),
    ),
  device: z.enum(["both", "desktop", "mobile"]),
  textColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  buttonColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  buttonTextColor: z.string().regex(/^#[0-9a-f]{6}$/i),
  textPosition: z.enum(["start", "center", "end"]),
  buttonPosition: z.enum(["start", "center", "end"]),
  imageAlt: z.string().trim().max(300),
  position: z.coerce.number().int().min(0).max(10_000),
  enabled: z.literal("on").optional().transform(Boolean),
});

export async function saveBanner(_previous: string, form: FormData) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/banners");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return "اطلاعات بنر را بررسی کنید. نشانی مقصد باید در فروشگاه باشد.";
  const { id, ...fields } = parsed.data;
  if (!(await saveStorefrontBanner(id || null, fields))) return "بنر پیدا نشد.";
  revalidatePath("/admin/banners");
  revalidatePath("/store");
  return "بنر ذخیره شد.";
}

export async function deleteBanner(form: FormData) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/banners");
  const id = z.uuid().parse(form.get("id"));
  await deleteStorefrontBanner(id);
  revalidatePath("/admin/banners");
  revalidatePath("/store");
}
