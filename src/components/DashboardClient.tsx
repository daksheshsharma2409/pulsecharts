"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Disc3, RefreshCw, Settings2, User } from "lucide-react";
import { AudioPreviewBar, type PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { OnboardingModal } from "@/components/OnboardingModal";
import { RangeSelector } from "@/components/RangeSelector";
import { RecentStreamsSection } from "@/components/RecentStreamsSection";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { DashboardSkeleton, SectionEmptyCard } from "@/components/StateCards";
import { StatsOverview } from "@/components/StatsOverview";
import { TopAlbumsSection } from "@/components/TopAlbumsSection";
import { TopArtistsSection } from "@/components/TopArtistsSection";
import { TopGenresSection } from "@/components/TopGenresSection";
import { TopTracksSection } from "@/components/TopTracksSection";
import { useCooldown } from "@/hooks/useCooldown";
import { useCurrentStream } from "@/hooks/useCurrentStream";
import { runDashboardChoreography } from "@/lib/motion";
import { fetchDashboardBundle, fetchRecentStreams } from "@/lib/statsfm";
import {
  clearStoredSettings,
  getServerSettingsSnapshot,
  loadSettings,
  RECENT_TTL_MS,
  readCachedDashboard,
  readCachedRecentStreams,
  saveSettings,
  subscribeSettings,
  writeCachedDashboard,
  writeCachedRecentStreams,
  type AppSettings,
  type SectionKey,
} from "@/lib/storage";
import {
  RANGE_OPTIONS,
  type DashboardBundle,
  type RecentStreamItem,
  type StatsRange,
} from "@/types/statsfm";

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
  const [manualSyncTick, setManualSyncTick] = useState(0);
  const lastManualTickRef = useRef(0);
  const lastRecentManualTickRef = useRef(0);

  const [result, setResult] = useState<{
    key: string;
    bundle: DashboardBundle | null;
    fetchedAt: number | null;
    error: string | null;
  }>({ key: "", bundle: null, fetchedAt: null, error: null });

  const [recentState, setRecentState] = useState<{
    userId: string;
    items: RecentStreamItem[];
    fetchedAt: number | null;
  }>({ userId: "", items: [], fetchedAt: null });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [manualPreview, setManualPreview] = useState<PreviewTrackInfo | null>(null);
  const [previewDismissed, setPreviewDismissed] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [toggleTick, setToggleTick] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const visibleSections = settings.sectionOrder.filter(
    (key) => !settings.hiddenSections.includes(key),
  );
  const visibleKey = visibleSections.join(",");

  const activeKey =
    hydrated && settings.userId ? `${settings.userId}:${range}:${manualSyncTick}` : "";
  const loading = Boolean(activeKey) && result.key !== activeKey;
  const bundle = result.bundle;
  const fetchedAt = result.fetchedAt;
  const error = result.key === activeKey ? result.error : null;

  const {
    remainingSeconds: manualSyncCooldown,
    startCooldown: startManualSyncCooldown,
    resetCooldown: resetManualSyncCooldown,
  } = useCooldown(60);
  const {
    remainingSeconds: currentSyncCooldown,
    startCooldown: startCurrentSyncCooldown,
    resetCooldown: resetCurrentSyncCooldown,
  } = useCooldown(6);

  const {
    currentStream,
    currentSettled,
    currentProgressMs,
    syncingCurrent,
    syncCurrent,
  } = useCurrentStream(
    settings.userId,
    hydrated && Boolean(settings.userId),
    manualSyncTick,
  );
  const isLiveCurrent = Boolean(currentStream?.isPlaying && currentStream.track);

  const playableTracks = useMemo<PreviewTrackInfo[]>(() => {
    if (!bundle?.tracks) return [];
    const list: PreviewTrackInfo[] = [];
    for (const item of bundle.tracks) {
      const url = item.track.spotifyPreview ?? item.track.appleMusicPreview;
      if (!url) continue;
      list.push({
        id: item.track.id,
        name: item.track.name,
        artistNames:
          item.track.artists.map((a) => a.name).join(", ") || "Unknown Artist",
        image: item.track.albums?.[0]?.image ?? null,
        previewUrl: url,
        loop: false,
      });
    }
    return list;
  }, [bundle]);

  const autoTopTrack = useMemo<PreviewTrackInfo | null>(() => {
    if (!currentSettled || isLiveCurrent || previewDismissed || playableTracks.length === 0) {
      return null;
    }
    return { ...playableTracks[0], loop: true };
  }, [currentSettled, isLiveCurrent, previewDismissed, playableTracks]);

  const previewTrack = manualPreview ?? autoTopTrack;

  function handleSelectPreview(track: PreviewTrackInfo) {
    if (previewTrack && previewTrack.id === track.id) {
      setToggleTick((t) => t + 1);
      return;
    }
    setPreviewDismissed(false);
    setManualPreview({ ...track, loop: false });
  }

  function stepTrack(delta: 1 | -1) {
    if (playableTracks.length === 0) return;
    const currentIdx = previewTrack
      ? playableTracks.findIndex((t) => t.id === previewTrack.id)
      : -1;
    const baseIdx = currentIdx >= 0 ? currentIdx : 0;
    const nextIdx =
      (baseIdx + delta + playableTracks.length) % playableTracks.length;
    setPreviewDismissed(false);
    setManualPreview({ ...playableTracks[nextIdx], loop: false });
  }

  useEffect(() => {
    if (!activeKey || !settings.userId) return;
    const controller = new AbortController();

    const isManualSync = manualSyncTick !== lastManualTickRef.current;
    lastManualTickRef.current = manualSyncTick;

    const cached = readCachedDashboard(settings.userId, range);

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

  // Independent 3-minute polling solely for /streams/recent
  useEffect(() => {
    if (!hydrated || !settings.userId) return;
    const userId = settings.userId;
    const controller = new AbortController();

    const syncRecent = (force: boolean) => {
      const cachedRecent = readCachedRecentStreams(userId);
      if (!force && cachedRecent?.isFresh) {
        Promise.resolve(cachedRecent).then((entry) => {
          if (controller.signal.aborted) return;
          setRecentState({
            userId,
            items: entry.items,
            fetchedAt: entry.fetchedAt,
          });
        });
        return;
      }

      fetchRecentStreams(userId, controller.signal)
        .then((items) => {
          const ts = writeCachedRecentStreams(userId, items);
          setRecentState({ userId, items, fetchedAt: ts });
        })
        .catch((err) => {
          if (err instanceof Error && err.name === "AbortError") return;
          if (cachedRecent) {
            setRecentState({
              userId,
              items: cachedRecent.items,
              fetchedAt: cachedRecent.fetchedAt,
            });
          }
        });
    };

    const isManual = manualSyncTick !== lastRecentManualTickRef.current;
    lastRecentManualTickRef.current = manualSyncTick;
    syncRecent(isManual);

    const intervalId = window.setInterval(() => {
      syncRecent(true);
    }, RECENT_TTL_MS);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, [hydrated, settings.userId, manualSyncTick]);

  useEffect(() => {
    if (!bundle || loading) return;
    return runDashboardChoreography(contentRef.current, true);
  }, [bundle, loading, visibleKey]);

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
    resetManualSyncCooldown();
    resetCurrentSyncCooldown();
    setSelectedRange(null);
    setResult({ key: "", bundle: null, fetchedAt: null, error: null });
    setRecentState({ userId: "", items: [], fetchedAt: null });
    setManualPreview(null);
    setPreviewDismissed(false);
    setIsAudioPlaying(false);
  }

  function triggerManualSync() {
    if (manualSyncCooldown > 0 || loading) return;
    startManualSyncCooldown();
    setManualSyncTick((t) => t + 1);
  }

  function handleSyncCurrent() {
    if (currentSyncCooldown > 0 || syncingCurrent) return;
    startCurrentSyncCooldown();
    syncCurrent();
  }

  const recentStreams = recentState.userId === settings.userId ? recentState.items : [];
  const recentFetchedAt = recentState.userId === settings.userId ? recentState.fetchedAt : null;

  function renderSection(key: SectionKey, forceAll: boolean) {
    if (!bundle) return null;
    switch (key) {
      case "recent":
        return (
          <RecentStreamsSection
            key="recent"
            streams={recentStreams}
            lastFetchedAt={recentFetchedAt}
            activeTrackId={previewTrack?.id ?? null}
            isAudioPlaying={isAudioPlaying}
            onPlayPreview={handleSelectPreview}
          />
        );
      case "artists":
        return <TopArtistsSection key="artists" artists={bundle.artists} forceAll={forceAll} />;
      case "tracks":
        return (
          <TopTracksSection
            key="tracks"
            tracks={bundle.tracks}
            activeTrackId={previewTrack?.id ?? null}
            isAudioPlaying={isAudioPlaying}
            forceAll={forceAll}
            onPlayPreview={handleSelectPreview}
          />
        );
      case "albums":
        return <TopAlbumsSection key="albums" albums={bundle.albums} forceAll={forceAll} />;
      case "genres":
        return <TopGenresSection key="genres" genres={bundle.genres} forceAll={forceAll} />;
    }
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
                disabled={loading || manualSyncCooldown > 0}
                aria-label={
                  manualSyncCooldown > 0
                    ? `Sync available in ${manualSyncCooldown}s`
                    : "Manual sync charts"
                }
                title={
                  manualSyncCooldown > 0
                    ? `Wait ${manualSyncCooldown}s before syncing again`
                    : "Manual sync from stats.fm"
                }
                className={`flex h-10 items-center justify-center rounded-full border border-white/15 bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-white hover:border-white/30 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition ${
                  manualSyncCooldown > 0 && !loading ? "gap-1.5 px-3" : "w-10"
                }`}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                {manualSyncCooldown > 0 && !loading && (
                  <span className="font-mono-num text-xs font-semibold">
                    {manualSyncCooldown}s
                  </span>
                )}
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
                  currentStream={currentStream}
                  currentProgressMs={currentProgressMs}
                  syncingCurrent={syncingCurrent}
                  currentCooldownSeconds={currentSyncCooldown}
                  onSyncCurrent={handleSyncCurrent}
                  range={range}
                  activeTrackId={previewTrack?.id ?? null}
                  isAudioPlaying={isAudioPlaying}
                  onPlayPreview={handleSelectPreview}
                />

                {/* Ordered Visible Sections */}
                {visibleSections.length === 0 ? (
                  <SectionEmptyCard
                    title="All chart sections are hidden"
                    message="Open Settings to re-enable Artists, Tracks, Albums, or Genres."
                  />
                ) : (
                  visibleSections.map((key) => renderSection(key, false))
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
          syncCooldownSeconds={manualSyncCooldown}
          onManualSync={triggerManualSync}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSaveSettings}
          onReset={handleReset}
        />
      )}

      <AudioPreviewBar
        track={previewTrack}
        toggleTick={toggleTick}
        onPlayingChange={setIsAudioPlaying}
        onNext={playableTracks.length > 1 ? () => stepTrack(1) : undefined}
        onPrev={playableTracks.length > 1 ? () => stepTrack(-1) : undefined}
        onClose={() => {
          setManualPreview(null);
          setPreviewDismissed(true);
          setIsAudioPlaying(false);
        }}
      />
    </div>
  );
}
