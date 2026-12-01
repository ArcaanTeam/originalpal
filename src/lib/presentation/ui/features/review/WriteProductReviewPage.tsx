import { redirect } from "next/navigation";
import { connection } from "next/server";
import { customerFromCookies } from "@/lib/presentation/http/customer/customerFromCookies";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import {
  getProductGallery,
  getPublishedProduct,
} from "@/lib/presentation/ui/features/commerce/ProductDetailPage";
import ReviewForm from "./ReviewForm";
import WriteProductReviewUI from "./WriteProductReviewUI";

export default async function WriteProductReviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const [product, customer] = await Promise.all([
    getPublishedProduct(slug),
    customerFromCookies(),
  ]);
  const productHref = `/store/product/${product.slug}`;
  if (!customer) redirect(customerSignInHref(productHref + "/review"));

  const cover = product.image ?? (await getProductGallery(product.id))[0];
  const labels = getDictionary().reviewForm;
  return (
    <WriteProductReviewUI
      title={labels.heading}
      productName={product.name}
      cover={cover}
      backLabel={labels.back}
      backHref={productHref + "#product-reviews"}
      form={
        <ReviewForm
          productId={product.id}
          displayName={customer.displayName?.trim()}
          translations={labels}
        />
      }
    />
  );
}
