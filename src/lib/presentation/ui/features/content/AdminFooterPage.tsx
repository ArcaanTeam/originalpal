import { getSessionFromCookies } from "@/lib/infrastructure/auth/session";
import { readStorefrontFooter } from "@/lib/infrastructure/container";
import { readFooterSettings } from "@/lib/infrastructure/persistence/content/storefrontFooterSettings";
import { assertPageRouteAccess } from "@/lib/presentation/auth/require-route-access";
import FooterSettingsForm from "./FooterSettingsForm";
import { defaultFooter } from "./footerDefaults";

export default async function AdminFooterPage({
  save,
}: {
  save(previous: string, form: FormData): Promise<string>;
}) {
  assertPageRouteAccess(await getSessionFromCookies(), "/admin/footer");
  const [settings, pages] = await Promise.all([
    readFooterSettings(),
    readStorefrontFooter(),
  ]);
  const defaults = defaultFooter(pages);
  const links = [
    { value: "/store", label: "صفحهٔ اصلی" },
    { value: "/store/products", label: "همهٔ محصولات" },
    ...defaults.groups.flatMap(({ links }) =>
      links.map(({ href, label }) => ({ value: href, label })),
    ),
  ];

  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-bold">فوتر فروشگاه</h1>
      <FooterSettingsForm
        initial={settings ?? defaults}
        links={links}
        save={save}
      />
    </main>
  );
}
