import { useId } from "react";
import { Star } from "lucide-react";
import { reviewMediaTypes } from "@/lib/domain/review/reviewMedia";
import { reviewNoteMaxLength } from "@/lib/domain/review/reviewNote";

export type ReviewFormTranslations = Record<
  | "rating"
  | "chooseRating"
  | "title"
  | "body"
  | "pros"
  | "cons"
  | "addMedia"
  | "mediaHint"
  | "submit"
  | "submitted",
  string
>;

export default function ReviewFormUI({
  ratings,
  showNameLabel,
  translations: t,
  pending,
  error,
  submitted,
  onSubmit,
}: {
  ratings: string[];
  showNameLabel?: string;
  translations: ReviewFormTranslations;
  pending: boolean;
  error?: string;
  submitted: boolean;
  onSubmit(data: FormData): void;
}) {
  const mediaHint = useId();
  if (submitted)
    return (
      <p role="status" className="mt-4">
        {t.submitted}
      </p>
    );
  return (
    <form
      className="mt-5 grid gap-3 border-t pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget));
      }}
    >
      <fieldset className="grid gap-1">
        <legend>{t.rating}</legend>
        <p className="text-sm text-[#58665f]">{t.chooseRating}</p>
        <div className="flex flex-wrap gap-1.5">
          {ratings.map((label, index) => (
            <label key={label} className="relative cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={index + 1}
                required
                className="peer sr-only"
              />
              <span className="sr-only">{label}</span>
              <span className="grid size-11 place-items-center rounded-lg border border-[#dce9e1] text-[#8b6a2a] peer-checked:border-[#ad7223] peer-checked:bg-[#ffedb6] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#087e68] hover:bg-[#fff7df] peer-checked:[&_svg]:fill-[#edac36]">
                <Star size={21} aria-hidden="true" />
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="grid gap-1">
        {t.title}
        <input
          name="title"
          required
          maxLength={160}
          className="min-h-11 rounded-lg border border-[#dce9e1] px-3 py-2"
        />
      </label>
      <label className="grid gap-1">
        {t.body}
        <textarea
          name="body"
          required
          maxLength={3000}
          rows={4}
          className="min-h-11 rounded-lg border border-[#dce9e1] px-3 py-2"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        {(["pros", "cons"] as const).map((field) => (
          <label key={field} className="grid gap-1">
            {t[field]}
            <textarea
              name={field}
              maxLength={reviewNoteMaxLength}
              rows={2}
              className="min-h-11 rounded-lg border border-[#dce9e1] px-3 py-2"
            />
          </label>
        ))}
      </div>
      <div className="grid gap-1">
        <label className="grid gap-1">
          {t.addMedia}
          <input
            name="media"
            type="file"
            multiple
            accept={reviewMediaTypes.join(",")}
            aria-describedby={mediaHint}
            className="min-h-11 w-full min-w-0 rounded-lg border border-[#dce9e1] px-3 py-2 text-sm file:me-3 file:font-semibold file:text-[#087e68]"
          />
        </label>
        <p id={mediaHint} className="text-sm text-[#58665f]">
          {t.mediaHint}
        </p>
      </div>
      {showNameLabel && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="showName"
            className="size-4 accent-[#087e68]"
          />
          {showNameLabel}
        </label>
      )}
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-fit rounded-lg bg-[#087e68] px-4 font-semibold text-white disabled:opacity-60"
      >
        {t.submit}
      </button>
    </form>
  );
}
