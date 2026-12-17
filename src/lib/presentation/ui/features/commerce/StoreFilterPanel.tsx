import type { ReactNode, RefObject } from "react";
import { X } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/lib/presentation/ui/components/ui/sheet";

export default function StoreFilterPanel({
  open,
  onOpenChange,
  trigger,
  title,
  closeLabel,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: RefObject<HTMLButtonElement | null>;
  title: string;
  closeLabel: string;
  children: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        finalFocus={trigger}
        showCloseButton={false}
        className="max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-white px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-[#263630]"
      >
        <div className="flex items-center justify-between gap-3">
          <SheetTitle className="font-bold">{title}</SheetTitle>
          <SheetClose
            type="button"
            aria-label={closeLabel}
            className="grid size-11 place-items-center rounded-xl hover:bg-[#eef6f2]"
          >
            <X size={20} aria-hidden="true" />
          </SheetClose>
        </div>
        {children}
      </SheetContent>
    </Sheet>
  );
}
