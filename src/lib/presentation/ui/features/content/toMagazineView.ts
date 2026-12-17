import type { MagazineArticleSummary } from "@/lib/application/port/magazine";
import { faDateTimeFormatter } from "@/lib/presentation/i18n/faFormatters";

export function toMagazineView(article: MagazineArticleSummary) {
  return {
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    author: article.author,
    date: article.publishAt
      ? faDateTimeFormatter.format(article.publishAt)
      : "",
  };
}
