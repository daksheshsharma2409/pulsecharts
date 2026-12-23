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
        className="inline-flex items-center border border-white/15 bg-[#0b0b0d]/90 p-0.5 rounded-full"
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
              className={`rounded-full px-3.5 py-1.5 font-mono-num text-[11px] font-semibold uppercase tracking-wider transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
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
        <p className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
          <Info className="h-3 w-3 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span>
            <strong className="text-[var(--text-secondary)]">{activeOption.windowLabel}:</strong>{" "}
            {activeOption.notes}
          </span>
        </p>
      )}
    </div>
  );
}
