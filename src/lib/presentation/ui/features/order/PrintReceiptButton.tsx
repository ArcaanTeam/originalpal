"use client";

export default function PrintReceiptButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="min-h-11 rounded-xl bg-[#087e68] px-4 text-sm font-bold text-white print:hidden"
    >
      {label}
    </button>
  );
}
