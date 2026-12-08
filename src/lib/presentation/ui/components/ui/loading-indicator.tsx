import { Spinner } from "./spinner";

export function LoadingIndicator({
  label = "در حال بارگذاری",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-label={label}
      className="grid min-h-[50svh] w-full place-items-center"
    >
      <Spinner
        decorative
        size="xl"
        variant="brand"
        className="motion-reduce:animate-none"
      />
    </div>
  );
}
