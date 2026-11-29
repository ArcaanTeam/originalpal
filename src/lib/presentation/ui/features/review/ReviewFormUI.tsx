export default function ReviewFormUI({
  pending,
  error,
  submitted,
  onSubmit,
}: {
  pending: boolean;
  error?: string;
  submitted: boolean;
  onSubmit(data: FormData): void;
}) {
  if (submitted)
    return (
      <p role="status" className="mt-4">
        دیدگاه شما برای بررسی ثبت شد.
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
      <h3 className="font-semibold">ثبت دیدگاه</h3>
      <label className="grid gap-1">
        امتیاز
        <select
          name="rating"
          required
          defaultValue=""
          className="w-fit rounded-lg border p-2"
        >
          <option value="" disabled>
            یک امتیاز انتخاب کنید
          </option>
          {["۱", "۲", "۳", "۴", "۵"].map((label, index) => (
            <option key={label} value={index + 1}>
              {label} از ۵
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        عنوان
        <input
          name="title"
          required
          maxLength={160}
          className="rounded-lg border p-2"
        />
      </label>
      <label className="grid gap-1">
        متن دیدگاه
        <textarea
          name="body"
          required
          maxLength={3000}
          rows={4}
          className="rounded-lg border p-2"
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
        ارسال دیدگاه
      </button>
    </form>
  );
}
