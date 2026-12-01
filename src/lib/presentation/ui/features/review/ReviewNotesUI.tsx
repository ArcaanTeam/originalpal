export default function ReviewNotesUI({
  pros,
  cons,
  translations,
}: {
  pros?: string | null;
  cons?: string | null;
  translations: { pros: string; cons: string };
}) {
  if (!pros && !cons) return null;
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-2">
      {pros && (
        <div className="rounded-lg bg-[#edf6f1] p-3 text-[#173a30]">
          <dt className="font-semibold">{translations.pros}</dt>
          <dd className="mt-1 wrap-break-word whitespace-pre-wrap">{pros}</dd>
        </div>
      )}
      {cons && (
        <div className="rounded-lg bg-[#f7f1e7] p-3 text-[#5e4931]">
          <dt className="font-semibold">{translations.cons}</dt>
          <dd className="mt-1 wrap-break-word whitespace-pre-wrap">{cons}</dd>
        </div>
      )}
    </dl>
  );
}
