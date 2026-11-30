export type ReviewFormTranslations = Record<
  "rating" | "chooseRating" | "title" | "body" | "submit" | "submitted",
  string
>;

export default function ReviewFormUI({
  ratings,
  translations: t,
  pending,
  error,
  submitted,
  onSubmit,
}: {
  ratings: string[];
  translations: ReviewFormTranslations;
  pending: boolean;
  error?: string;
  submitted: boolean;
  onSubmit(data: FormData): void;
}) {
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
      <label className="grid gap-1">
        {t.rating}
        <select
          name="rating"
          required
          defaultValue=""
          className="min-h-11 w-full rounded-lg border border-[#dce9e1] px-3"
        >
          <option value="" disabled>
            {t.chooseRating}
          </option>
          {ratings.map((label, index) => (
            <option key={label} value={index + 1}>
              {label}
            </option>
          ))}
        </select>
      </label>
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
