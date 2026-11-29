import { Heart } from "lucide-react";

export default function WishlistButtonUI({
  action,
  pending,
  saved,
  error,
}: {
  action(form: FormData): void;
  pending: boolean;
  saved: boolean;
  error?: string;
}) {
  return (
    <form action={action} className="mt-3 space-y-2">
      <input type="hidden" name="operation" value={saved ? "remove" : "save"} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#dce9e4] px-3 text-sm font-semibold text-[#087e68] disabled:opacity-60"
      >
        <Heart size={17} aria-hidden fill={saved ? "currentColor" : "none"} />
        {saved ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      </button>
      {error && (
        <p role="alert" className="text-sm text-red-800">
          {error}
        </p>
      )}
    </form>
  );
}
