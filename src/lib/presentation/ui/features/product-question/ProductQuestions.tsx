import { cookies } from "next/headers";
import Link from "next/link";
import { connection } from "next/server";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { readPublishedProductQuestions } from "@/lib/infrastructure/persistence/product-question/productQuestions";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { customerSignInHref } from "@/lib/presentation/http/customer/customerSignInHref";
import ProductQuestionForm from "./ProductQuestionForm";
import ProductQuestionsUI from "./ProductQuestionsUI";

export default async function ProductQuestions({
  productId,
  productSlug,
}: {
  productId: string;
  productSlug: string;
}) {
  await connection();
  const [questions, jar] = await Promise.all([
    readPublishedProductQuestions(productId),
    cookies(),
  ]);
  const token = parseCustomerSessionToken(
    jar.get(customerSessionCookie)?.value,
  );
  const customer = token && (await readCustomerSession(token));

  return (
    <ProductQuestionsUI
      questions={questions}
      action={
        customer ? (
          <ProductQuestionForm productId={productId} />
        ) : (
          <Link
            href={customerSignInHref(
              `/store/product/${productSlug}#product-questions`,
            )}
            className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
          >
            ورود برای ثبت پرسش
          </Link>
        )
      }
    />
  );
}
