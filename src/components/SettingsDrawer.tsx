"use client";

import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw, Settings2, X } from "lucide-react";
import {
  clearStoredSettings,
  parseStatsFmUserInput,
  type AccentTheme,
  type AppSettings,
} from "@/lib/storage";
import { RANGE_OPTIONS, type StatsRange } from "@/types/statsfm";

interface SettingsDrawerProps {
  settings: AppSettings;
  onClose: () => void;
  onSave: (next: AppSettings) => void;
  onReset: () => void;
}

const ACCENTS: Array<{ id: AccentTheme; label: string; swatch: string }> = [
  { id: "emerald", label: "Spotify Green", swatch: "#1ed760" },
  { id: "coral", label: "Sunset Coral", swatch: "#ff6b4a" },
  { id: "cyan", label: "Electric Cyan", swatch: "#38bdf8" },
];

export function SettingsDrawer({
  settings,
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

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" aria-hidden="true" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-white/15 bg-[#0b0f17] p-6 shadow-2xl"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <Settings2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h2 id="settings-title" className="font-display text-xl font-bold text-white">
                Studio Settings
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
                className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono-num text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              />
              <p className="text-[11px] text-[var(--text-muted)]">
                Stored locally in browser <code>localStorage</code>. Clear to return to onboarding.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="settings-range"
                className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Default Time Window
              </label>
              <select
                id="settings-range"
                value={draft.defaultRange}
                onChange={(e) =>
                  setDraft({ ...draft, defaultRange: e.target.value as StatsRange })
                }
                className="rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white focus:border-[var(--accent)] focus:outline-none"
              >
                {RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} — {opt.windowLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Accent Palette
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ACCENTS.map((item) => {
                  const selected = draft.accentTheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, accentTheme: item.id })}
                      className={`flex flex-col items-start gap-2 rounded-xl border p-3 text-left transition cursor-pointer ${
                        selected
                          ? "border-[var(--accent)] bg-white/10"
                          : "border-white/10 bg-black/30 hover:border-white/25"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span className="text-[11px] font-medium text-white">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Visual &amp; Motion
              </span>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-medium">3D Wave &amp; Turntable</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Three.js 3D wave terrain &amp; vinyl stage
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={draft.enable3D}
                  onChange={(e) => setDraft({ ...draft, enable3D: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-medium">Sway &amp; Scroll Choreography</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Anime.js count-ups, sway &amp; scroll reveals
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={draft.enableMotion}
                  onChange={(e) => setDraft({ ...draft, enableMotion: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 cursor-pointer">
                <div>
                  <div className="text-sm font-medium">Explicit Content Badges</div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Show &ldquo;E&rdquo; tag on explicit tracks
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={draft.showExplicitBadges}
                  onChange={(e) =>
                    setDraft({ ...draft, showExplicitBadges: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--accent)]"
                />
              </label>
            </div>
          </form>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-4">
          <button
            type="submit"
            form="settings-form"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-black hover:brightness-110 cursor-pointer"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Save Settings
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-medium text-[var(--text-secondary)] hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Stored User &amp; Settings
          </button>
        </div>
      </aside>
    </div>
  );
}
