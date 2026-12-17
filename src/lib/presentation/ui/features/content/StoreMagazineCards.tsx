import Link from "@/lib/presentation/ui/features/commerce/StoreLink";

export interface MagazineArticleView {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
}

export default function StoreMagazineCards({
  articles,
  heading: Heading = "h2",
  className = "grid gap-4 md:grid-cols-2",
}: {
  articles: readonly MagazineArticleView[];
  heading?: "h2" | "h3";
  className?: string;
}) {
  return (
    <ul className={className}>
      {articles.map((article) => (
        <li
          key={article.slug}
          className="space-y-3 rounded-2xl border border-[#eeece7] bg-white p-5"
        >
          <Heading className="text-lg font-bold">
            <Link
              href={`/store/magazine/${encodeURIComponent(article.slug)}`}
              className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
            >
              {article.title}
            </Link>
          </Heading>
          <p className="leading-7">{article.excerpt}</p>
          <p className="text-sm text-[#56625d]">
            {article.author} · {article.date}
          </p>
        </li>
      ))}
    </ul>
  );
}
