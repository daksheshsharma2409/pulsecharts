import type { ChartIndicator } from "@/types/statsfm";

export function formatDurationMs(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms) || ms <= 0) return "—";
  const totalSec = Math.floor(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function formatListeningTime(ms: number | null | undefined): {
  primary: string;
  secondary: string;
} {
  if (ms == null || !Number.isFinite(ms) || ms <= 0) {
    return { primary: "0m", secondary: "No playback data" };
  }
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return {
      primary: `${hours.toLocaleString()}h ${minutes}m`,
      secondary: `${days}d ${remHours}h total`,
    };
  }
  if (hours > 0) {
    return {
      primary: `${hours}h ${minutes}m`,
      secondary: `${totalMinutes.toLocaleString()} minutes`,
    };
  }
  return {
    primary: `${totalMinutes}m`,
    secondary: `${Math.round(ms / 1000).toLocaleString()} seconds`,
  };
}

export function formatCompactNumber(num: number | null | undefined): string {
  if (num == null || !Number.isFinite(num)) return "—";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

export function formatReleaseDate(value: number | string | null | undefined): string {
  if (value == null) return "Unknown release";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown release";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getIndicatorMeta(indicator: ChartIndicator): {
  label: string;
  tone: "up" | "down" | "new" | "same";
} {
  switch (indicator) {
    case "UP":
      return { label: "▲ Rising", tone: "up" };
    case "DOWN":
      return { label: "▼ Falling", tone: "down" };
    case "NEW":
      return { label: "★ New", tone: "new" };
    case "SAME":
      return { label: "• Steady", tone: "same" };
    default:
      return { label: "•", tone: "same" };
  }
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatRelativeTime(value: string | number | null | undefined): string {
  if (value == null) return "—";
  const ts = typeof value === "number" ? value : Date.parse(value);
  if (!Number.isFinite(ts)) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
