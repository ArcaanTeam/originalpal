"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { Menu } from "lucide-react";

export default function StoreMobileMenu({
  label,
  links,
}: {
  label: string;
  links: readonly { href: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="relative shrink-0 lg:hidden"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="grid size-10 place-items-center rounded-xl border border-[#eeece7] text-[#38413d]"
      >
        <Menu size={19} aria-hidden />
      </button>
      <nav
        id={id}
        aria-label={label}
        hidden={!open}
        className="absolute start-0 top-full z-10 mt-2 w-48 rounded-xl border border-[#eeece7] bg-white p-2 text-[#34433d] shadow-lg"
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-[#f5f6f3] focus-visible:bg-[#f5f6f3]"
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
