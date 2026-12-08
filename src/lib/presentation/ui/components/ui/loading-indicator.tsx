export function LoadingIndicator({
  label = "در حال بارگذاری",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      data-page-loading
      className="grid min-h-[50svh] w-full place-items-center"
    >
      <span
        data-loading-dots
        aria-hidden="true"
        className="flex items-center gap-1.5 text-brand"
      >
        <span className="size-2 rounded-full bg-current" />
        <span className="size-2 rounded-full bg-current" />
        <span className="size-2 rounded-full bg-current" />
      </span>
    </div>
  );
}
