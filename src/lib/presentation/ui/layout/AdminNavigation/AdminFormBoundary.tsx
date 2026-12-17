"use client";
import type { ReactNode } from "react";

export default function AdminFormBoundary({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      data-admin-content
      className="relative min-w-0 self-stretch p-4 md:col-start-2 md:row-start-1 md:px-8 md:py-6"
      onKeyDown={(event) => {
        const input = event.target;
        if (
          event.key !== "Enter" ||
          event.nativeEvent.isComposing ||
          !(input instanceof HTMLInputElement) ||
          !input.form
        )
          return;
        // Keep deliberate keyboard activation of controls and combobox selections.
        if (["submit", "button", "reset", "file", "image"].includes(input.type))
          return;
        event.preventDefault();
      }}
    >
      {children}
    </div>
  );
}
