export default function ProductQuestionFormUI({
  pending,
  submitted,
  failed,
  onSubmit,
}: {
  pending: boolean;
  submitted: boolean;
  failed: boolean;
  onSubmit: (question: string) => void;
}) {
  if (submitted) return <p role="status">پرسش شما برای بررسی ثبت شد.</p>;

  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        const question = new FormData(event.currentTarget).get("question");
        if (typeof question === "string" && question.trim()) onSubmit(question);
      }}
    >
      <label htmlFor="product-question" className="block font-semibold">
        پرسش شما دربارهٔ این محصول
      </label>
      <textarea
        name="question"
        id="product-question"
        rows={3}
        maxLength={1000}
        required
        className="block w-full rounded-xl border border-[#d7ddd8] p-3"
      />
      {failed && <p role="alert">ارسال پرسش ناموفق بود. دوباره تلاش کنید.</p>}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-xl bg-[#087e68] px-4 font-semibold text-white disabled:opacity-50"
      >
        {pending ? "در حال ارسال…" : "ارسال پرسش"}
      </button>
    </form>
  );
}
