"use client";

import { useActionState, useState } from "react";
import { Button } from "@/lib/presentation/ui/components/ui/button";
import { Input } from "@/lib/presentation/ui/components/ui/input";

interface FaqFormView {
  id: string;
  question: string;
  answer: string;
  position: number;
  published: boolean;
}

export type FaqAction = (previous: string, form: FormData) => Promise<string>;

export default function AdminFaqForm({
  initial,
  save,
  translations: t,
}: {
  initial?: FaqFormView;
  save: FaqAction;
  translations: Record<
    "question" | "answer" | "position" | "published" | "save" | "saved",
    string
  >;
}) {
  const [question, setQuestion] = useState(initial?.question ?? "");
  const [answer, setAnswer] = useState(initial?.answer ?? "");
  const [position, setPosition] = useState(String(initial?.position ?? 0));
  const [published, setPublished] = useState(initial?.published ?? false);
  const [result, action, pending] = useActionState(
    async (previous: string, form: FormData) => {
      const state = await save(previous, form);
      if (state === "saved" && !initial) {
        setQuestion("");
        setAnswer("");
        setPosition("0");
        setPublished(false);
      }
      return state;
    },
    "",
  );
  return (
    <form action={action}>
      <input type="hidden" name="id" value={initial?.id ?? ""} />
      <fieldset disabled={pending} className="grid gap-3">
        <label className="grid gap-1 text-sm">
          {t.question}
          <Input
            name="question"
            required
            maxLength={200}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          {t.answer}
          <textarea
            name="answer"
            required
            maxLength={3000}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            rows={3}
            className="rounded-lg border bg-field p-2"
          />
        </label>
        <label className="grid max-w-48 gap-1 text-sm">
          {t.position}
          <Input
            name="position"
            inputMode="numeric"
            maxLength={10}
            required
            value={position}
            onChange={(event) => setPosition(event.target.value)}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            name="published"
            type="checkbox"
            checked={published}
            onChange={(event) => setPublished(event.target.checked)}
          />
          {t.published}
        </label>
        {result === "saved" ? (
          <p role="status" className="text-sm">
            {t.saved}
          </p>
        ) : (
          result && (
            <p role="alert" className="text-sm text-destructive">
              {result}
            </p>
          )
        )}
        <Button type="submit" className="min-h-11 justify-self-start">
          {t.save}
        </Button>
      </fieldset>
    </form>
  );
}
