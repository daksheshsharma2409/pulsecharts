import { AlertCircle, Minus, Sparkles, TrendingDown, TrendingUp } from "lucide-react";
import { getIndicatorMeta } from "@/lib/format";
import type { ChartIndicator } from "@/types/statsfm";

export function IndicatorBadge({ indicator }: { indicator: ChartIndicator }) {
  const { tone } = getIndicatorMeta(indicator);

  if (tone === "up") {
    return (
      <span
        title="Rank moved up"
        className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300"
      >
        <TrendingUp className="h-2.5 w-2.5" aria-hidden="true" />
        UP
      </span>
    );
  }
  if (tone === "down") {
    return (
      <span
        title="Rank moved down"
        className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300"
      >
        <TrendingDown className="h-2.5 w-2.5" aria-hidden="true" />
        DOWN
      </span>
    );
  }
  if (tone === "new") {
    return (
      <span
        title="New entry in chart"
        className="inline-flex items-center gap-0.5 rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200"
      >
        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
        NEW
      </span>
    );
  }
  return (
    <span
      title="Steady rank"
      className="inline-flex items-center gap-0.5 rounded-full bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
    >
      <Minus className="h-2.5 w-2.5" aria-hidden="true" />
    </span>
  );
}

export function SectionEmptyCard({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div
      role="status"
      className="surface-card flex flex-col items-center justify-center gap-2 p-8 text-center"
    >
      <AlertCircle className="h-7 w-7 text-[var(--text-muted)]" aria-hidden="true" />
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
        {message}
      </p>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading listening telemetry">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="surface-card h-72 animate-pulse lg:col-span-7" />
        <div className="surface-card h-72 animate-pulse lg:col-span-5" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="surface-card h-24 animate-pulse" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="surface-card h-72 animate-pulse" />
        ))}
      </div>
    </div>
  );
}
