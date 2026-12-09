"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { socialPlatforms } from "@/lib/domain/content/storefrontFooter";
import { isLocalProductImage } from "@/lib/domain/product/localImage";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { saveFooterSettings } from "@/lib/infrastructure/persistence/content/storefrontFooterSettings";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";

const text = (max: number) => z.string().trim().min(1).max(max);
const internalLink = text(500).refine((value) => {
  const target = URL.parse(value, "https://storefront.invalid");
  return (
    value.startsWith("/") &&
    target?.origin === "https://storefront.invalid" &&
    (target.pathname === "/store" || target.pathname.startsWith("/store/"))
  );
});
const externalLink = text(1800).refine((value) => {
  const target = URL.parse(value);
  return Boolean(
    target?.protocol === "https:" && !target.username && !target.password,
  );
});
const schema = z
  .object({
    groups: z
      .array(
        z.object({
          id: text(200),
          title: text(120),
          links: z
            .array(
              z.object({ id: text(200), label: text(120), href: internalLink }),
            )
            .max(16),
        }),
      )
      .max(6),
    social: z
      .array(
        z.object({
          platform: z.enum(socialPlatformsKeys()),
          href: z.union([z.literal(""), externalLink]),
          enabled: z.boolean(),
          iconUrl: z.union([
            z.literal(""),
            text(2048).refine(isLocalProductImage),
          ]),
        }),
      )
      .max(11),
  })
  .refine(
    ({ social }) =>
      new Set(social.map(({ platform }) => platform)).size === social.length &&
      social.every(({ href, enabled }) => !enabled || !!href),
  );

function socialPlatformsKeys() {
  return Object.keys(socialPlatforms) as Array<keyof typeof socialPlatforms>;
}

export async function saveFooter(_previous: string, form: FormData) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/footer");
  let value: unknown;
  try {
    value = JSON.parse(String(form.get("settings")));
  } catch {
    return "اطلاعات فوتر معتبر نیست.";
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success)
    return "عنوان‌ها و مقصد پیوندها را بررسی کنید. شبکه‌های فعال به نشانی HTTPS نیاز دارند.";
  await saveFooterSettings(parsed.data);
  revalidatePath("/store", "layout");
  return "فوتر فروشگاه ذخیره شد.";
}
