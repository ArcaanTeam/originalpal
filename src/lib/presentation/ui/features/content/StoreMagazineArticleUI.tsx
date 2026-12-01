import Link from "next/link";
import type { ReactNode } from "react";
import type { MagazineTopic } from "@/lib/application/port/magazine";
import MarkdownRenderer from "@/lib/presentation/ui/components/ui/markdown/markdown-renderer";
import StoreMagazineCards, {
  type MagazineArticleView,
} from "./StoreMagazineCards";

const link =
  "inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline";

export default function StoreMagazineArticleUI({
  article,
  body,
  topics,
  related,
  sharing,
  products,
  translations: t,
}: {
  article: MagazineArticleView;
  body: string;
  topics: MagazineTopic[];
  related: MagazineArticleView[];
  sharing: ReactNode;
  products: { name: string; href: string }[];
  translations: Record<"title" | "relatedProducts" | "outline", string>;
}) {
  return (
    <main
      id="store-content"
      tabIndex={-1}
      className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]"
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <Link href="/store/magazine" className={link}>
          {t.title}
        </Link>
        <article className="space-y-5 rounded-2xl border border-[#eeece7] bg-white p-5 md:p-8">
          <header className="space-y-3">
            <h1 className="text-3xl leading-relaxed font-black">
              {article.title}
            </h1>
            <p className="leading-7">{article.excerpt}</p>
            <p className="text-sm text-[#56625d]">
              {article.author} · {article.date}
            </p>
            {topics.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {topics.map(({ kind, slug, name }) => (
                  <li key={kind + ":" + slug}>
                    <Link
                      href={
                        "/store/magazine?" +
                        new URLSearchParams({ [kind]: slug })
                      }
                      className="inline-flex min-h-11 items-center rounded-xl bg-[#eff6f2] px-3 text-sm font-semibold text-[#087e68] hover:underline"
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {sharing}
          </header>
          <MarkdownRenderer
            content={body}
            outlineLabel={t.outline}
            className="leading-8"
          />
        </article>
        {products.length > 0 && (
          <section
            aria-labelledby="article-products"
            className="space-y-2 rounded-xl border border-[#eeece7] bg-white p-5"
          >
            <h2 id="article-products" className="font-bold">
              {t.relatedProducts}
            </h2>
            <ul>
              {products.map((product) => (
                <li key={product.href}>
                  <Link href={product.href} className={link}>
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {related.length > 0 && (
          <section aria-labelledby="related-articles" className="space-y-3">
            <h2 id="related-articles" className="text-xl font-bold">
              مطالب مرتبط
            </h2>
            <StoreMagazineCards articles={related} heading="h3" />
          </section>
        )}
      </div>
    </main>
  );
}
