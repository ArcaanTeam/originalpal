"use server";

import { revalidatePath } from "next/cache";
import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { writeFaq } from "@/lib/infrastructure/container";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import { parseFaqForm } from "@/lib/presentation/http/content/parseFaqForm";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";

export async function changeFaq(
  _previous: string,
  form: FormData,
): Promise<string> {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/faq");
  const labels = getDictionary().faq;
  const fields = parseFaqForm(form);
  if (!fields) return labels.invalid;
  if (!(await writeFaq({ ...fields, id: fields.id || null })))
    return labels.missing;
  revalidatePath("/admin/faq");
  revalidatePath("/store/faq");
  return "saved";
}
