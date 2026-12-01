export interface PublicStorefrontPage {
  slug: string;
  title: string;
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  noindex: boolean;
  updatedAt: Date;
}
