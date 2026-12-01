"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const number = new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 });

export default function StoreDealCountdown({
  remainingMs,
  label,
  ended,
  daysLabel,
  compact = false,
}: {
  remainingMs: number;
  label: string;
  ended: string;
  daysLabel: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const [seconds, setSeconds] = useState(Math.ceil(remainingMs / 1000));
  const refreshed = useRef(false);

  useEffect(() => {
    const expires = performance.now() + remainingMs;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((expires - performance.now()) / 1000),
      );
      setSeconds(remaining);
      if (remaining === 0) {
        window.clearInterval(interval);
        if (!refreshed.current) {
          refreshed.current = true;
          router.refresh();
        }
      }
    };
    const interval = window.setInterval(tick, 1000);
    tick();
    return () => window.clearInterval(interval);
  }, [remainingMs, router]);

  const days = Math.floor(seconds / 86400);
  const time = [
    Math.floor(seconds / 3600) % 24,
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((value) => number.format(value))
    .join(":");

  return (
    <div
      role="timer"
      aria-label={label}
      className={
        compact
          ? "rounded-lg bg-white/10 px-2 py-1"
          : "rounded-xl bg-white/10 px-4 py-3"
      }
    >
      <p className={compact ? "sr-only" : "text-xs text-[#e2e8ed]"}>{label}</p>
      <p
        className={
          compact
            ? "flex items-center gap-1 text-xs font-bold text-[#f7bb45] tabular-nums"
            : "mt-1 flex items-center gap-2 text-lg font-bold text-[#f7bb45] tabular-nums"
        }
      >
        {seconds > 0 ? (
          <>
            {days > 0 && (
              <span>
                {number.format(days)} {daysLabel}
              </span>
            )}
            <bdi dir="ltr">{time}</bdi>
          </>
        ) : (
          ended
        )}
      </p>
    </div>
  );
}
