import { Check } from "lucide-react";

const steps = [
  ["cart", "سبد خرید"],
  ["shipping", "ارسال"],
  ["payment", "پرداخت"],
  ["success", "تأیید سفارش"],
] as const;

export default function CheckoutProgress({
  current,
}: {
  current: (typeof steps)[number][0];
}) {
  const active = steps.findIndex(([id]) => id === current);
  return (
    <nav aria-label="مراحل خرید" className="print:hidden">
      <ol className="grid grid-cols-4 gap-1 rounded-xl border border-[#dce9e1] bg-white p-2 text-center text-xs sm:gap-2 sm:text-sm">
        {steps.map(([id, label], index) => (
          <li
            key={id}
            aria-current={index === active ? "step" : undefined}
            className="flex min-h-10 items-center justify-center gap-1 rounded-lg px-1 text-[#53665c] aria-[current=step]:bg-[#e7f4ed] aria-[current=step]:font-bold aria-[current=step]:text-[#145b4e]"
          >
            {index < active && <Check size={14} aria-hidden="true" />}
            {label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
