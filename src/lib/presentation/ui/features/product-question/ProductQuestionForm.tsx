"use client";

import useSubmitProductQuestion from "@/lib/presentation/data/feature/product-question/useSubmitProductQuestion";
import ProductQuestionFormUI from "./ProductQuestionFormUI";

export default function ProductQuestionForm({
  productId,
}: {
  productId: string;
}) {
  const submission = useSubmitProductQuestion(productId);
  return (
    <ProductQuestionFormUI
      pending={submission.isPending}
      submitted={submission.isSuccess}
      failed={submission.isError}
      onSubmit={submission.mutate}
    />
  );
}
