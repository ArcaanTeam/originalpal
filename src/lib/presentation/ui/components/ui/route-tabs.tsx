"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export interface RouteTab {
  id: string;
  href: string;
  label: string;
}

export function RouteTabs({
  label,
  items,
  active,
}: {
  label: string;
  items: readonly RouteTab[];
  active: string | null;
}) {
  const navigation = useRef<HTMLElement>(null);

  useEffect(() => {
    navigation.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <nav
      ref={navigation}
      aria-label={label}
      className="overflow-x-auto border-b"
    >
      <ul className="flex min-w-max gap-2">
        {items.map(({ id, href, label }) => (
          <li key={id}>
            <Link
              href={href}
              aria-current={id === active ? "page" : undefined}
              className="inline-flex min-h-11 items-center border-b-2 border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground hover:bg-hover hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:border-brand aria-[current=page]:font-semibold aria-[current=page]:text-brand"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
