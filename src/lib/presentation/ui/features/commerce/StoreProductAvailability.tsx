import { cn } from "cn";

export interface StoreProductAvailabilityView {
  available: boolean;
  label: string;
}

export default function StoreProductAvailability({
  availability,
}: {
  availability: StoreProductAvailabilityView;
}) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        availability.available
          ? "bg-[#e6f2ea] text-[#1d6146]"
          : "bg-[#f1eeea] text-[#5e554c]",
      )}
    >
      {availability.label}
    </span>
  );
}
