import { ChevronLeft } from "lucide-react";
import Link from "@/lib/presentation/ui/features/commerce/StoreLink";
import StoreMagazineCards, {
  type MagazineArticleView,
} from "./StoreMagazineCards";

export default function StoreMagazineRailUI({
  articles,
  translations,
}: {
  articles: readonly MagazineArticleView[];
  translations: { title: string; all: string };
}) {
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="home-magazine-title" className="mt-10 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="home-magazine-title" className="text-lg font-black">
          {translations.title}
        </h2>
        <Link
          href="/store/magazine"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-[#087e68] hover:underline"
        >
          {translations.all}
          <ChevronLeft size={16} aria-hidden="true" />
        </Link>
      </div>
      <StoreMagazineCards
        articles={articles}
        heading="h3"
        className="grid gap-4 md:grid-cols-3"
      />
    </section>
  );
}
