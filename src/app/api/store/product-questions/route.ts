import type { NextRequest } from "next/server";
import { submitProductQuestionUseCase } from "@/lib/application/usecase/product-question/submitProductQuestion";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { saveProductQuestion } from "@/lib/infrastructure/persistence/product-question/productQuestions";
import { submitProductQuestionHandler } from "@/lib/presentation/http/product-question/submitProductQuestionHandler";

const submit = submitProductQuestionUseCase(saveProductQuestion);

export function POST(request: NextRequest) {
  return submitProductQuestionHandler(request, {
    readSession: readCustomerSession,
    submit,
  });
}
