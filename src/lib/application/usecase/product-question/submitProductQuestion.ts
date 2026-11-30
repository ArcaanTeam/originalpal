import { invalid, notFound } from "@/lib/application/errors";
import type {
  ProductQuestionSubmission,
  SaveProductQuestion,
} from "@/lib/application/port/product-question";

export function submitProductQuestionUseCase(save: SaveProductQuestion) {
  return async (question: ProductQuestionSubmission): Promise<void> => {
    const body = question.body.trim();
    if (!body || body.length > 1000)
      throw invalid("product_question_invalid", "invalid product question");

    if (!(await save({ ...question, body })))
      throw notFound("product_not_found", "product not found");
  };
}
