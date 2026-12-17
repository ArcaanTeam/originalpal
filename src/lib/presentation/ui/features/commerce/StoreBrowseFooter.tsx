import type { ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { readStorefrontFooter } from "@/lib/infrastructure/container";
import { readFooterSettings } from "@/lib/infrastructure/persistence/content/storefrontFooterSettings";
import StoreSocialLinks from "@/lib/presentation/ui/features/content/StoreSocialLinks";
import { defaultFooter } from "@/lib/presentation/ui/features/content/footerDefaults";
import Link from "./StoreLink";

export default async function StoreBrowseFooter({
  newsletter,
}: {
  newsletter?: ReactNode;
}) {
  const settings = await readFooterSettings();
  const { groups, social } =
    settings ?? defaultFooter(await readStorefrontFooter());

  return (
    <footer className="border-t border-[#eeece7] bg-white">
      <div className="mx-auto flex max-w-[1280px] justify-end px-4 py-3 sm:px-7 lg:px-10">
        <a
          href="#store-content"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dce9e1] px-4 text-sm font-semibold text-[#087e68]"
        >
          بازگشت به بالا <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
      {newsletter}
      <div className="mx-auto grid max-w-[1280px] gap-5 px-4 py-6 sm:grid-cols-3 sm:px-7 lg:px-10">
        {groups.map(({ id, title, links }) => (
          <nav key={id} aria-label={title}>
            <p className="font-bold text-[#34433d]">{title}</p>
            <ul className="mt-1 grid grid-cols-2 gap-x-2 gap-y-1">
              {links.map(({ id: linkId, href, label }) => (
                <li key={linkId}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center text-sm text-[#145b4e] hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="space-y-4">
          <StoreSocialLinks items={social} />
          <p className="text-xs text-[#56625d]">
            © تمامی حقوق برای اورجینال‌پل محفوظ است.
          </p>
        </div>
      </div>
    </footer>
  );
}
