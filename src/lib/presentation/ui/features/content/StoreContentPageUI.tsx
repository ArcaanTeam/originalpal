import Link from "next/link";
import MarkdownRenderer from "@/lib/presentation/ui/components/ui/markdown/markdown-renderer";

export default function StoreContentPageUI({
  title,
  body,
  back,
  revision,
}: {
  title: string;
  body: string;
  back: string;
  revision?: { label: string; iso: string };
}) {
  return (
    <main
      id="store-content"
      tabIndex={-1}
      className="min-h-svh bg-[#fbfbf9] px-4 py-8 text-[#263630]"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          href="/store"
          className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
        >
          {back}
        </Link>
        <article className="space-y-5 rounded-2xl border border-[#eeece7] bg-white p-5 md:p-8">
          <h1 className="text-3xl font-black">{title}</h1>
          {revision && (
            <p className="text-sm text-[#56625d]">
              آخرین به‌روزرسانی{" "}
              <time dateTime={revision.iso}>{revision.label}</time>
            </p>
          )}
          <MarkdownRenderer content={body} className="leading-8" />
        </article>
      </div>
    </main>
  );
}
