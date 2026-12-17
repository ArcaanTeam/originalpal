"use client";
import { lazy, Suspense, useRef, useState, type ReactNode } from "react";

const loadPanel = () => import("./StoreFilterPanel");
const Panel = lazy(loadPanel);

export default function StoreFilterSheet({
  title,
  icon,
  closeLabel,
  children,
}: {
  title: string;
  icon: ReactNode;
  closeLabel: string;
  children: ReactNode;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={() => void loadPanel()}
        onFocus={() => void loadPanel()}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dce9e1] bg-white px-3 text-sm font-semibold"
      >
        {icon}
        {title}
      </button>
      {mounted && (
        <Suspense fallback={null}>
          <Panel
            title={title}
            closeLabel={closeLabel}
            open={open}
            onOpenChange={setOpen}
            trigger={trigger}
          >
            {children}
          </Panel>
        </Suspense>
      )}
    </>
  );
}
