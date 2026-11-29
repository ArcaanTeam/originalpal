import { Button } from "@/lib/presentation/ui/components/ui/button";

export default function ReviewDecisionUI({
  disabled,
  failed,
  onApprove,
  onReject,
}: {
  disabled: boolean;
  failed: boolean;
  onApprove(): void;
  onReject(): void;
}) {
  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={disabled} onClick={onApprove}>
          تأیید و انتشار
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={onReject}
        >
          رد دیدگاه
        </Button>
      </div>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          تصمیم ثبت نشد. صفحه را تازه کنید و دوباره تلاش کنید.
        </p>
      )}
    </div>
  );
}
