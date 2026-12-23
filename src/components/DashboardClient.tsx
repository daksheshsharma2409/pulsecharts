"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Disc3, Info, RefreshCw, Settings2, User } from "lucide-react";
import { AmbientCanvas } from "@/components/AmbientCanvas";
import { AudioPreviewBar, type PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { OnboardingModal } from "@/components/OnboardingModal";
import { RangeSelector } from "@/components/RangeSelector";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { DashboardSkeleton, SectionEmptyCard } from "@/components/StateCards";
import { StatsOverview } from "@/components/StatsOverview";
import { TopAlbumsSection } from "@/components/TopAlbumsSection";
import { TopArtistsSection } from "@/components/TopArtistsSection";
import { TopGenresSection } from "@/components/TopGenresSection";
import { TopTracksSection } from "@/components/TopTracksSection";
import { runDashboardChoreography } from "@/lib/motion";
import { fetchDashboardBundle } from "@/lib/statsfm";
import {
  clearStoredSettings,
  getServerSettingsSnapshot,
  loadSettings,
  saveSettings,
  subscribeSettings,
  type AppSettings,
} from "@/lib/storage";
import { RANGE_OPTIONS, type DashboardBundle, type StatsRange } from "@/types/statsfm";

const NAV_LINKS = [
  { href: "#artists", label: "Artists" },
  { href: "#tracks", label: "Tracks" },
  { href: "#albums", label: "Albums" },
  { href: "#genres", label: "Genres" },
];

const emptySubscribe = () => () => {};

export function DashboardClient() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const settings = useSyncExternalStore(
    subscribeSettings,
    loadSettings,
    getServerSettingsSnapshot,
  );
  const [selectedRange, setSelectedRange] = useState<StatsRange | null>(null);
  const range = selectedRange ?? settings.defaultRange;
  const [refreshTick, setRefreshTick] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    bundle: DashboardBundle | null;
    error: string | null;
  }>({ key: "", bundle: null, error: null });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewTrack, setPreviewTrack] = useState<PreviewTrackInfo | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeKey = hydrated && settings.userId ? `${settings.userId}:${range}:${refreshTick}` : "";
  const loading = Boolean(activeKey) && result.key !== activeKey;
  const bundle = result.bundle;
  const error = result.key === activeKey ? result.error : null;

  useEffect(() => {
    document.documentElement.setAttribute("data-accent", settings.accentTheme);
  }, [settings.accentTheme]);

  useEffect(() => {
    if (!activeKey || !settings.userId) return;
    const controller = new AbortController();

    fetchDashboardBundle(settings.userId, range, controller.signal)
      .then((nextBundle) => {
        setResult({ key: activeKey, bundle: nextBundle, error: null });
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setResult({
          key: activeKey,
          bundle: null,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load listening telemetry from stats.fm.",
        });
      });

    return () => controller.abort();
  }, [activeKey, settings.userId, range]);

  useEffect(() => {
    if (!bundle || loading) return;
    return runDashboardChoreography(contentRef.current, settings.enableMotion);
  }, [bundle, loading, settings.enableMotion]);

  function handleOnboardingComplete(userId: string) {
    saveSettings({ ...settings, userId });
  }

  function handleSaveSettings(next: AppSettings) {
    saveSettings(next);
    if (next.defaultRange !== settings.defaultRange) {
      setSelectedRange(next.defaultRange);
    }
    if (!next.userId) {
      setResult({ key: "", bundle: null, error: null });
    }
  }

  function handleReset() {
    clearStoredSettings();
    setSelectedRange(null);
    setResult({ key: "", bundle: null, error: null });
    setPreviewTrack(null);
  }

  const showOnboarding = hydrated && !settings.userId;
  const activeRangeMeta =
    RANGE_OPTIONS.find((opt) => opt.value === range) ?? RANGE_OPTIONS[1];

  return (
    <div className="relative min-h-screen flex flex-col">
      <AmbientCanvas enabled={settings.enable3D} accent={settings.accentTheme} />

      {/* Crisp Editorial Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-white/15 bg-[#0b0b0d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-7">
            <a href="#" className="flex items-center gap-2.5 group">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent)] text-black">
                <Disc3 className="h-4 w-4 vinyl-spin" aria-hidden="true" />
              </span>
              <span className="font-editorial text-2xl tracking-tight text-white">
                Nocturne <span className="italic text-[var(--accent)]">Press</span>
              </span>
            </a>

            <nav aria-label="Chart sections" className="hidden md:flex items-center gap-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="font-mono-num text-[11px] uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--accent)] transition"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <RangeSelector value={range} onChange={setSelectedRange} compact />
            </div>

            {settings.userId && (
              <button
                type="button"
                onClick={() => setRefreshTick((t) => t + 1)}
                disabled={loading}
                aria-label="Refresh charts"
                title="Refresh telemetry"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-[var(--text-secondary)] hover:text-white hover:border-[var(--accent)] disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open studio settings"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3.5 py-2 font-mono-num text-[11px] font-semibold uppercase tracking-wider text-white hover:border-[var(--accent)] hover:text-[var(--accent)] transition cursor-pointer"
            >
              <Settings2 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-10 space-y-12 pb-28">
        {/* Range Bar (mobile) / Window Context (desktop) + Active User Pill */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sm:hidden">
            <RangeSelector value={range} onChange={setSelectedRange} />
          </div>
          <p className="hidden sm:flex items-center gap-2 font-mono-num text-[11px] text-[var(--text-muted)]">
            <Info className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>
              <strong className="text-[var(--text-secondary)]">{activeRangeMeta.windowLabel}:</strong>{" "}
              {activeRangeMeta.notes}
            </span>
          </p>

          {settings.userId && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex w-fit items-center gap-2 border border-white/15 bg-black/60 px-3 py-1 font-mono-num text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-white transition cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span className="truncate max-w-[200px]">
                {bundle?.user?.displayName || settings.userId}
              </span>
            </button>
          )}
        </div>

        {/* Error / Warning States */}
        {error && (
          <div
            role="alert"
            className="press-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-rose-500/40 bg-rose-500/10 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-rose-300 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-bold text-rose-200">Unable to fetch stats.fm data</h2>
                <p className="mt-0.5 text-xs text-rose-200/80">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="shrink-0 border border-white/25 bg-black/60 px-4 py-2 font-mono-num text-xs font-semibold text-white hover:border-[var(--accent)] cursor-pointer"
            >
              Check User ID
            </button>
          </div>
        )}

        {bundle?.warnings && bundle.warnings.length > 0 && (
          <div className="border border-amber-400/30 bg-amber-400/10 px-4 py-3 font-mono-num text-xs text-amber-200">
            {bundle.warnings.join(" • ")}
          </div>
        )}

        {/* Loading or Data */}
        {!hydrated || (loading && !bundle) ? (
          <DashboardSkeleton />
        ) : !settings.userId ? (
          <SectionEmptyCard
            title="Waiting for your stats.fm profile"
            message="Connect your stats.fm user ID to load your personal Spotify charts."
          />
        ) : bundle ? (
          <div ref={contentRef} className="space-y-16">
            {!bundle.user &&
            !bundle.stats &&
            bundle.artists.length === 0 &&
            bundle.tracks.length === 0 &&
            bundle.albums.length === 0 &&
            bundle.genres.length === 0 ? (
              <SectionEmptyCard
                title={`No public data found for "${settings.userId}"`}
                message="Verify your stats.fm user ID in Settings or ensure your profile & chart privacy settings are set to public in the stats.fm app."
              />
            ) : (
              <>
                <StatsOverview
                  user={bundle.user}
                  stats={bundle.stats}
                  topArtist={bundle.artists[0] ?? null}
                  topTrack={bundle.tracks[0] ?? null}
                  range={range}
                  enable3D={settings.enable3D}
                  accent={settings.accentTheme}
                  isPreviewPlaying={Boolean(previewTrack)}
                  onPlayPreview={setPreviewTrack}
                />

                <TopArtistsSection artists={bundle.artists} />

                <TopTracksSection
                  tracks={bundle.tracks}
                  showExplicit={settings.showExplicitBadges}
                  activeTrackId={previewTrack?.id ?? null}
                  onPlayPreview={setPreviewTrack}
                />

                <TopAlbumsSection albums={bundle.albums} />

                <TopGenresSection genres={bundle.genres} />
              </>
            )}
          </div>
        ) : null}
      </main>

      <OnboardingModal isOpen={showOnboarding} onComplete={handleOnboardingComplete} />

      {settingsOpen && (
        <SettingsDrawer
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSaveSettings}
          onReset={handleReset}
        />
      )}

      <AudioPreviewBar track={previewTrack} onClose={() => setPreviewTrack(null)} />
    </div>
  );
}
