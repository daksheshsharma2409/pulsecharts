"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Disc3, RefreshCw, Settings2, User } from "lucide-react";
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
  readCachedDashboard,
  saveSettings,
  subscribeSettings,
  writeCachedDashboard,
  type AppSettings,
} from "@/lib/storage";
import { RANGE_OPTIONS, type DashboardBundle, type StatsRange } from "@/types/statsfm";

type ViewTab = "all" | "artists" | "tracks" | "albums" | "genres";

const VIEW_TABS: Array<{ id: ViewTab; label: string }> = [
  { id: "all", label: "Overview" },
  { id: "artists", label: "Artists" },
  { id: "tracks", label: "Tracks" },
  { id: "albums", label: "Albums" },
  { id: "genres", label: "Genres" },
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
  const [activeTab, setActiveTab] = useState<ViewTab>("all");
  const [manualSyncTick, setManualSyncTick] = useState(0);
  const lastManualTickRef = useRef(0);

  const [result, setResult] = useState<{
    key: string;
    bundle: DashboardBundle | null;
    fetchedAt: number | null;
    error: string | null;
  }>({ key: "", bundle: null, fetchedAt: null, error: null });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [previewTrack, setPreviewTrack] = useState<PreviewTrackInfo | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const activeKey =
    hydrated && settings.userId ? `${settings.userId}:${range}:${manualSyncTick}` : "";
  const loading = Boolean(activeKey) && result.key !== activeKey;
  const bundle = result.bundle;
  const fetchedAt = result.fetchedAt;
  const error = result.key === activeKey ? result.error : null;

  useEffect(() => {
    if (!activeKey || !settings.userId) return;
    const controller = new AbortController();

    const isManualSync = manualSyncTick !== lastManualTickRef.current;
    lastManualTickRef.current = manualSyncTick;

    const cached = readCachedDashboard(settings.userId, range);

    // Manual sync refreshes all range types so every tab has fresh data
    if (isManualSync) {
      const otherRanges = RANGE_OPTIONS.map((o) => o.value).filter((r) => r !== range);
      Promise.all([
        fetchDashboardBundle(settings.userId, range, controller.signal),
        ...otherRanges.map((r) =>
          fetchDashboardBundle(settings.userId, r, controller.signal)
            .then((b) => writeCachedDashboard(settings.userId, r, b))
            .catch(() => null),
        ),
      ])
        .then(([activeBundle]) => {
          const ts = writeCachedDashboard(settings.userId, range, activeBundle);
          setResult({
            key: activeKey,
            bundle: activeBundle,
            fetchedAt: ts,
            error: null,
          });
        })
        .catch((err) => {
          if (err instanceof Error && err.name === "AbortError") return;
          if (cached) {
            setResult({
              key: activeKey,
              bundle: {
                ...cached.bundle,
                warnings: [
                  ...cached.bundle.warnings,
                  `Showing cached data (live sync failed: ${err instanceof Error ? err.message : "network error"}).`,
                ],
              },
              fetchedAt: cached.fetchedAt,
              error: null,
            });
            return;
          }
          setResult({
            key: activeKey,
            bundle: null,
            fetchedAt: null,
            error:
              err instanceof Error
                ? err.message
                : "Failed to load listening telemetry from stats.fm.",
          });
        });

      return () => controller.abort();
    }

    // Serve from localStorage without fetching if fetched within the last 30 minutes
    if (cached?.isFresh) {
      Promise.resolve(cached).then((entry) => {
        if (controller.signal.aborted) return;
        setResult({
          key: activeKey,
          bundle: entry.bundle,
          fetchedAt: entry.fetchedAt,
          error: null,
        });
      });
      return () => controller.abort();
    }

    fetchDashboardBundle(settings.userId, range, controller.signal)
      .then((nextBundle) => {
        const ts = writeCachedDashboard(settings.userId, range, nextBundle);
        setResult({
          key: activeKey,
          bundle: nextBundle,
          fetchedAt: ts,
          error: null,
        });
      })
      .catch((err) => {
        if (err instanceof Error && err.name === "AbortError") return;
        // Fallback to stale cached bundle if available during rate limit / network error
        if (cached) {
          setResult({
            key: activeKey,
            bundle: {
              ...cached.bundle,
              warnings: [
                ...cached.bundle.warnings,
                `Showing cached data (live sync failed: ${err instanceof Error ? err.message : "network error"}).`,
              ],
            },
            fetchedAt: cached.fetchedAt,
            error: null,
          });
          return;
        }
        setResult({
          key: activeKey,
          bundle: null,
          fetchedAt: null,
          error:
            err instanceof Error
              ? err.message
              : "Failed to load listening telemetry from stats.fm.",
        });
      });

    return () => controller.abort();
  }, [activeKey, settings.userId, range, manualSyncTick]);

  useEffect(() => {
    if (!bundle || loading) return;
    return runDashboardChoreography(contentRef.current, true);
  }, [bundle, loading, activeTab]);

  function handleOnboardingComplete(userId: string) {
    saveSettings({ ...settings, userId });
  }

  function handleSaveSettings(next: AppSettings) {
    saveSettings(next);
    if (next.defaultRange !== settings.defaultRange) {
      setSelectedRange(next.defaultRange);
    }
    if (!next.userId) {
      setResult({ key: "", bundle: null, fetchedAt: null, error: null });
    }
  }

  function handleReset() {
    clearStoredSettings();
    setSelectedRange(null);
    setResult({ key: "", bundle: null, fetchedAt: null, error: null });
    setPreviewTrack(null);
  }

  function triggerManualSync() {
    setManualSyncTick((t) => t + 1);
  }

  const showOnboarding = hydrated && !settings.userId;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      {/* Studio Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0a0c10]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <a href="#" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-black">
              <Disc3 className="h-5 w-5 vinyl-spin" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Pulse<span className="text-[var(--accent)]">Charts</span>
            </span>
          </a>

          <div className="hidden md:block">
            <RangeSelector value={range} onChange={setSelectedRange} compact />
          </div>

          <div className="flex items-center gap-2.5">
            {settings.userId && (
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-[var(--bg-card)] px-3.5 py-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:border-white/30 hover:text-white transition cursor-pointer"
              >
                <User className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span className="max-w-[160px] truncate">
                  {bundle?.user?.displayName || settings.userId}
                </span>
              </button>
            )}

            {settings.userId && (
              <button
                type="button"
                onClick={triggerManualSync}
                disabled={loading}
                aria-label="Manual sync charts"
                title="Manual sync from stats.fm"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white hover:border-white/30 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </button>
            )}

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-[var(--accent)] transition cursor-pointer"
            >
              <Settings2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 space-y-10 pb-28">
        {/* Mobile Range Selector */}
        <div className="md:hidden">
          <RangeSelector value={range} onChange={setSelectedRange} />
        </div>

        {/* Error / Warning States */}
        {error && (
          <div
            role="alert"
            className="studio-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-rose-500/40 bg-rose-500/10 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-rose-300 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-rose-200">Unable to fetch stats.fm data</h2>
                <p className="mt-0.5 text-sm text-rose-200/85">{error}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="shrink-0 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white hover:bg-white/25 cursor-pointer"
            >
              Check User ID
            </button>
          </div>
        )}

        {bundle?.warnings && bundle.warnings.length > 0 && (
          <div className="studio-card border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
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
          <div ref={contentRef} className="space-y-10">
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
                  topAlbum={bundle.albums[0] ?? null}
                  range={range}
                  isPreviewPlaying={Boolean(previewTrack)}
                  onPlayPreview={setPreviewTrack}
                />

                {/* Full-Width Section View Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-3">
                  <div
                    role="tablist"
                    aria-label="Chart sections"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {VIEW_TABS.map((tab) => {
                      const active = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setActiveTab(tab.id)}
                          className={`rounded-full px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                            active
                              ? "bg-white text-black"
                              : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs sm:text-sm text-[var(--text-muted)]">
                    Click any artist, track, or album to inspect details
                  </span>
                </div>

                {/* Full-Width Uncrowded Sections */}
                {(activeTab === "all" || activeTab === "artists") && (
                  <TopArtistsSection
                    artists={bundle.artists}
                    forceAll={activeTab === "artists"}
                  />
                )}

                {(activeTab === "all" || activeTab === "tracks") && (
                  <TopTracksSection
                    tracks={bundle.tracks}
                    activeTrackId={previewTrack?.id ?? null}
                    forceAll={activeTab === "tracks"}
                    onPlayPreview={setPreviewTrack}
                  />
                )}

                {(activeTab === "all" || activeTab === "albums") && (
                  <TopAlbumsSection
                    albums={bundle.albums}
                    forceAll={activeTab === "albums"}
                  />
                )}

                {(activeTab === "all" || activeTab === "genres") && (
                  <TopGenresSection
                    genres={bundle.genres}
                    forceAll={activeTab === "genres"}
                  />
                )}
              </>
            )}
          </div>
        ) : null}
      </main>

      <OnboardingModal isOpen={showOnboarding} onComplete={handleOnboardingComplete} />

      {settingsOpen && (
        <SettingsDrawer
          settings={settings}
          lastFetchedAt={fetchedAt}
          syncing={loading}
          onManualSync={triggerManualSync}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSaveSettings}
          onReset={handleReset}
        />
      )}

      <AudioPreviewBar track={previewTrack} onClose={() => setPreviewTrack(null)} />
    </div>
  );
}
