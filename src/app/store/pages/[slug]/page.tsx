import type { Metadata } from "next";
import { Suspense, type ComponentProps } from "react";
import CommerceScreenLoading from "@/lib/presentation/ui/features/commerce/CommerceScreenLoading";
import StoreContentPage, {
  getPublicStoreContent,
} from "@/lib/presentation/ui/features/content/StoreContentPage";
import { publicMetadata } from "@/app/store/publicMetadata";

type Props = ComponentProps<typeof StoreContentPage>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPublicStoreContent(slug);
  if (!page) return { robots: { index: false, follow: false } };
  return {
    ...(await publicMetadata(`/store/pages/${encodeURIComponent(slug)}`, {
      title: page.seoTitle || page.title,
      description: page.seoDescription || page.title,
    })),
    robots: page.noindex ? { index: false, follow: true } : undefined,
  };
}

export default function StoreContentRoute(props: Props) {
  return (
    <Suspense fallback={<CommerceScreenLoading area="store" />}>
      <StoreContentPage {...props} />
    </Suspense>
  );
}
