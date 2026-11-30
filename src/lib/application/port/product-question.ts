export interface ProductQuestionSubmission {
  productId: string;
  customerId: string;
  body: string;
}

export type SaveProductQuestion = (
  question: ProductQuestionSubmission,
) => Promise<boolean>;

export interface PublishedProductQuestion {
  id: string;
  body: string;
  answer: string | null;
}
