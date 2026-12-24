"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock3, RefreshCw, RotateCcw, Settings2, X } from "lucide-react";
import {
  clearStoredSettings,
  parseStatsFmUserInput,
  type AppSettings,
} from "@/lib/storage";
import { RANGE_OPTIONS, type StatsRange } from "@/types/statsfm";

interface SettingsDrawerProps {
  settings: AppSettings;
  activeRange: StatsRange;
  lastFetchedAt: number | null;
  syncing: boolean;
  onManualSync: () => void;
  onClose: () => void;
  onSave: (next: AppSettings) => void;
  onReset: () => void;
}

function formatSyncTime(fetchedAt: number | null): string {
  if (!fetchedAt) return "Not synced yet";
  const diffMin = Math.floor((Date.now() - fetchedAt) / 60_000);
  if (diffMin < 1) return "Synced just now";
  if (diffMin < 60) return `Synced ${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  return `Synced ${diffHrs}h ago`;
}

export function SettingsDrawer({
  settings,
  activeRange,
  lastFetchedAt,
  syncing,
  onManualSync,
  onClose,
  onSave,
  onReset,
}: SettingsDrawerProps) {
  const [draft, setDraft] = useState<AppSettings>(settings);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const parsedId = parseStatsFmUserInput(draft.userId);
    onSave({ ...draft, userId: parsedId });
    onClose();
  }

  function handleClear() {
    clearStoredSettings();
    onReset();
    onClose();
  }

  const activeRangeLabel =
    RANGE_OPTIONS.find((r) => r.value === activeRange)?.label ?? activeRange;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-white/15 bg-[#10131c] p-6 shadow-2xl"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <Settings2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="settings-title" className="font-display text-2xl font-bold text-white">
                Settings
              </h2>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close settings"
              className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form id="settings-form" onSubmit={handleSave} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="settings-userid"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                stats.fm User ID
              </label>
              <input
                id="settings-userid"
                type="text"
                value={draft.userId}
                onChange={(e) => setDraft({ ...draft, userId: e.target.value })}
                placeholder="Enter stats.fm user ID or URL"
                className="rounded-xl border border-white/20 bg-black/50 px-3.5 py-3 font-mono-num text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
              <p className="text-xs text-[var(--text-muted)]">
                Saved locally in browser <code>localStorage</code>. Clear it to re-open first-time setup.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="settings-range"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Default Time Range
              </label>
              <select
                id="settings-range"
                value={draft.defaultRange}
                onChange={(e) =>
                  setDraft({ ...draft, defaultRange: e.target.value as StatsRange })
                }
                className="rounded-xl border border-white/20 bg-black/70 px-3.5 py-3 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              >
                {RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} — {opt.windowLabel}
                  </option>
                ))}
              </select>
            </div>
          </form>

          {/* Cache & Manual Sync */}
          <div className="flex flex-col gap-3 border-t border-white/10 pt-5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Data Sync &amp; Cache
            </span>
            <div className="rounded-xl border border-white/10 bg-black/35 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  {activeRangeLabel} cache
                </span>
                <span className="font-mono-num text-white">
                  {formatSyncTime(lastFetchedAt)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                To prevent rate limits, fetched ranges are cached in <code>localStorage</code> for 30 minutes. Use Manual Sync to fetch fresh stats immediately.
              </p>
              <button
                type="button"
                onClick={onManualSync}
                disabled={!settings.userId || syncing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} aria-hidden="true" />
                {syncing ? "Syncing from stats.fm…" : `Manual Sync (${activeRangeLabel})`}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5">
          <button
            type="submit"
            form="settings-form"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-black hover:brightness-110 cursor-pointer"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Save Settings
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-[var(--text-secondary)] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Stored User &amp; Cache
          </button>
        </div>
      </aside>
    </div>
  );
}
