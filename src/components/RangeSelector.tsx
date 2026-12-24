"use client";

import { Info } from "lucide-react";
import { RANGE_OPTIONS, type StatsRange } from "@/types/statsfm";

interface RangeSelectorProps {
  value: StatsRange;
  onChange: (range: StatsRange) => void;
  compact?: boolean;
}

export function RangeSelector({ value, onChange, compact = false }: RangeSelectorProps) {
  const activeOption =
    RANGE_OPTIONS.find((opt) => opt.value === value) ?? RANGE_OPTIONS[1];

  return (
    <div className="flex flex-col gap-2">
      <div
        role="tablist"
        aria-label="Listening time range"
        className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/15 bg-[var(--bg-card)] p-1"
      >
        {RANGE_OPTIONS.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              title={`${option.windowLabel} — ${option.notes}`}
              onClick={() => onChange(option.value)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? "bg-[var(--accent)] text-black shadow-[0_0_16px_var(--accent-glow)]"
                  : "text-[var(--text-secondary)] hover:text-white"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {!compact && (
        <p className="flex items-center gap-2 text-xs sm:text-sm text-[var(--text-secondary)]">
          <Info className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>
            <strong className="text-white">{activeOption.windowLabel}:</strong>{" "}
            {activeOption.notes}
          </span>
        </p>
      )}
    </div>
  );
}
