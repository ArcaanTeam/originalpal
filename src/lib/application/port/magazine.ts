export interface MagazineArticleSummary {
  slug: string;
  title: string;
  excerpt: string;
  author: string;
  publishAt: Date | null;
}

export interface MagazineArticle extends MagazineArticleSummary {
  id: string;
  body: string;
}

export type MagazineTopicKind = "category" | "tag";

export interface MagazineTopic {
  kind: MagazineTopicKind;
  slug: string;
  name: string;
}

export type MagazineFilters = Partial<Record<MagazineTopicKind, string>>;
