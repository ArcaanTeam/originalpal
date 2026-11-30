export interface PublishedFaq {
  id: string;
  question: string;
  answer: string;
}

export interface FaqEditorEntry extends PublishedFaq {
  position: number;
  published: boolean;
}

export interface SaveFaqInput extends Omit<FaqEditorEntry, "id"> {
  id: string | null;
}
