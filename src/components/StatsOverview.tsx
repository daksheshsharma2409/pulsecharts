"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, ArrowUpRight, Clock3, Disc3, Headphones, Play, Radio, RefreshCw, Sparkles, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs, formatListeningTime } from "@/lib/format";
import {
  RANGE_OPTIONS,
  type CurrentStreamItem,
  type StatsFmUser,
  type StatsRange,
  type StreamStats,
  type TopAlbumItem,
  type TopArtistItem,
  type TopTrackItem,
} from "@/types/statsfm";

interface StatsOverviewProps {
  user: StatsFmUser | null;
  stats: StreamStats | null;
  topArtist: TopArtistItem | null;
  topTrack: TopTrackItem | null;
  topAlbum: TopAlbumItem | null;
  currentStream: CurrentStreamItem | null;
  currentProgressMs: number | null;
  syncingCurrent: boolean;
  currentCooldownSeconds: number;
  onSyncCurrent: () => void;
  range: StatsRange;
  activeTrackId: number | null;
  isAudioPlaying: boolean;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function StatsOverview({
  user,
  stats,
  topArtist,
  topTrack,
  topAlbum,
  currentStream,
  currentProgressMs,
  syncingCurrent,
  currentCooldownSeconds,
  onSyncCurrent,
  range,
  activeTrackId,
  isAudioPlaying,
  onPlayPreview,
}: StatsOverviewProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [showArtistPrimary, setShowArtistPrimary] = useState(false);
  const listening = formatListeningTime(stats?.durationMs ?? stats?.playedMs?.sum);
  const totalHours = Math.floor((stats?.durationMs ?? stats?.playedMs?.sum ?? 0) / 3_600_000);
  const activeRangeMeta =
    RANGE_OPTIONS.find((opt) => opt.value === range) ?? RANGE_OPTIONS[1];

  const isLiveCurrent = Boolean(currentStream?.isPlaying && currentStream.track);
  const spotlightTrack = isLiveCurrent ? currentStream!.track : topTrack?.track ?? null;

  const featuredAlbum = isLiveCurrent
    ? currentStream!.track.albums?.[0] ?? null
    : topTrack?.track.albums?.[0] ?? topAlbum?.album ?? null;

  const featuredCover =
    featuredAlbum?.image ??
    spotlightTrack?.artists?.[0]?.image ??
    (!isLiveCurrent ? topArtist?.artist.image : null) ??
    null;

  const primaryArtist = isLiveCurrent
    ? currentStream!.track.artists?.[0] ?? null
    : topTrack?.track.artists?.[0] ?? topArtist?.artist ?? null;

  const artistNames =
    spotlightTrack?.artists?.map((a) => a.name).join(", ") ||
    (!isLiveCurrent ? topArtist?.artist.name : "") ||
    "Featured Artist";

  const trackPreviewUrl =
    spotlightTrack?.spotifyPreview ?? spotlightTrack?.appleMusicPreview ?? null;

  const isSpotlightPlaying = Boolean(
    spotlightTrack && activeTrackId === spotlightTrack.id && isAudioPlaying,
  );

  const activeCover = showArtistPrimary
    ? (primaryArtist?.image ?? featuredCover)
    : featuredCover;

  const liveDurationMs = isLiveCurrent ? currentStream?.track.durationMs ?? null : null;
  const liveProgressPct =
    isLiveCurrent && liveDurationMs && currentProgressMs != null
      ? Math.min(100, Math.max(0, Math.round((currentProgressMs / liveDurationMs) * 100)))
      : 0;

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  }

  return (
    <section
      aria-labelledby="overview-heading"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch"
    >
      {/* Left: High-Contrast Summary + 2x2 Big Metric Cards */}
      <div data-reveal className="flex flex-col justify-start gap-7 lg:col-span-7">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3.5">
            <Artwork
              src={user?.image}
              alt={user?.displayName ?? "Listener"}
              size={56}
              rounded="full"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-[var(--accent)]">
                  {activeRangeMeta.windowLabel}
                </span>
                {user?.isPlus && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold)]/20 px-2.5 py-0.5 text-xs font-bold text-[var(--gold)]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" /> Plus
                  </span>
                )}
              </div>
              <p className="truncate text-sm text-[var(--text-secondary)]">
                {user?.profile?.bio || activeRangeMeta.notes}
              </p>
            </div>
          </div>

          <h1
            id="overview-heading"
            className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl"
          >
            {user?.displayName ? (
              <>
                {user.displayName}&rsquo;s{" "}
                <span className="text-[var(--accent)]">Listening Report</span>
              </>
            ) : (
              <>
                Your <span className="text-[var(--accent)]">Listening Report</span>
              </>
            )}
          </h1>
        </div>

        {stats ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="studio-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Clock3 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Listening Time
              </div>
              <div className="mt-2 font-display text-4xl font-extrabold text-white">
                <span data-countup={totalHours}>{totalHours}</span>h
              </div>
              <div className="mt-1 text-sm text-[var(--text-secondary)]">
                {listening.primary} ({listening.secondary})
              </div>
            </div>

            <div className="studio-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Headphones className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                Total Streams
              </div>
              <div
                data-countup={stats.count ?? 0}
                className="mt-2 font-display text-4xl font-extrabold text-[var(--accent)]"
              >
                {stats.count != null ? stats.count.toLocaleString() : "—"}
              </div>
              <div className="mt-1 text-sm text-[var(--text-secondary)]">
                Avg {formatDurationMs(stats.playedMs?.avg)} per track
              </div>
            </div>

            <div className="studio-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Users className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                Unique Artists
              </div>
              <div
                data-countup={stats.cardinality?.artists ?? 0}
                className="mt-2 font-display text-4xl font-extrabold text-white"
              >
                {stats.cardinality?.artists ?? "—"}
              </div>
              <div className="mt-1 text-sm text-[var(--text-secondary)]">
                Discovered in window
              </div>
            </div>

            <div className="studio-card p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                <Disc3 className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
                Tracks &amp; Albums
              </div>
              <div
                data-countup={stats.cardinality?.tracks ?? 0}
                className="mt-2 font-display text-4xl font-extrabold text-white"
              >
                {stats.cardinality?.tracks ?? "—"}
              </div>
              <div className="mt-1 text-sm text-[var(--text-secondary)]">
                Across {stats.cardinality?.albums ?? 0} albums
              </div>
            </div>
          </div>
        ) : (
          <SectionEmptyCard
            title="No stream summary for this range"
            message={
              range === "today"
                ? "The 'today' window requires imported streaming history or stats.fm Plus. Switch to 4 Weeks, 6 Months, or Lifetime."
                : "Stream telemetry is hidden or empty for this account."
            }
          />
        )}
      </div>

      {/* Right: Now Playing (when live) OR #1 Rotation Fallback */}
      <div
        data-reveal
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 0.18s ease-out",
        }}
        className={`studio-card flex flex-col justify-between overflow-hidden lg:col-span-5 ${
          isLiveCurrent ? "border-[var(--accent)]/40" : ""
        }`}
      >
        <div className="relative overflow-hidden bg-[var(--bg-well)] px-5 pt-4 pb-5">
          {activeCover && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-2xl"
              style={{ backgroundImage: `url(${activeCover})` }}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/40 via-[#0f1219]/45 to-[#0f1219]" />

          <div className="relative z-10 mb-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)] backdrop-blur-md">
              {isLiveCurrent ? (
                <>
                  <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                  Now Playing
                </>
              ) : (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  #1 Rotation
                </>
              )}
            </span>

            <div className="flex min-w-0 items-center justify-end gap-1.5">
              {isLiveCurrent && (currentStream?.deviceName || currentStream?.platform) ? (
                <span className="max-w-[160px] truncate rounded-full bg-black/70 px-3 py-1 text-xs text-[var(--text-secondary)] backdrop-blur-md">
                  {currentStream.deviceName || currentStream.platform}
                </span>
              ) : (
                <span className="rounded-full bg-black/60 px-3 py-1 text-xs text-[var(--text-secondary)] backdrop-blur-md">
                  {activeRangeMeta.label}
                </span>
              )}

              <button
                type="button"
                onClick={onSyncCurrent}
                disabled={syncingCurrent || currentCooldownSeconds > 0}
                aria-label={
                  currentCooldownSeconds > 0
                    ? `Wait ${currentCooldownSeconds}s before syncing current song`
                    : "Sync current song"
                }
                title={
                  currentCooldownSeconds > 0
                    ? `Wait ${currentCooldownSeconds}s before syncing again`
                    : "Sync current song"
                }
                className={`flex h-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/75 text-[var(--text-secondary)] backdrop-blur-md transition hover:border-[var(--accent)] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                  currentCooldownSeconds > 0 && !syncingCurrent ? "gap-1 px-2.5" : "w-7"
                }`}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${syncingCurrent ? "animate-spin text-[var(--accent)]" : ""}`}
                  aria-hidden="true"
                />
                {currentCooldownSeconds > 0 && !syncingCurrent && (
                  <span className="font-mono-num text-[11px] font-semibold text-white">
                    {currentCooldownSeconds}s
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="relative z-10 mx-auto w-52 sm:w-[264px] aspect-square overflow-hidden rounded-xl bg-[var(--bg-card)] shadow-[0_20px_44px_rgba(0,0,0,0.65)] ring-1 ring-white/15">
            <Artwork
              src={activeCover}
              alt={
                showArtistPrimary
                  ? artistNames
                  : (featuredAlbum?.name ?? spotlightTrack?.name ?? "Featured Album")
              }
              size={512}
              fill
              rounded="none"
              className="border-0 transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          {primaryArtist && spotlightTrack && (
            <button
              type="button"
              onClick={() => setShowArtistPrimary((v) => !v)}
              aria-label={
                showArtistPrimary
                  ? "Show album cover on top"
                  : "Swap to show artist image on top"
              }
              title={showArtistPrimary ? "Show album cover" : "Swap album & artist"}
              className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showArtistPrimary ? "Album" : "Artist"}</span>
            </button>
          )}

          {trackPreviewUrl && spotlightTrack && (
            <button
              type="button"
              data-audio-control
              onClick={() =>
                onPlayPreview({
                  id: spotlightTrack.id,
                  name: spotlightTrack.name,
                  artistNames,
                  image: featuredCover,
                  previewUrl: trackPreviewUrl,
                })
              }
              aria-label={
                isSpotlightPlaying
                  ? `Pause preview of ${spotlightTrack.name}`
                  : `Play preview of ${spotlightTrack.name}`
              }
              className="absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-black shadow-xl transition hover:scale-105 cursor-pointer"
            >
              {isSpotlightPlaying ? (
                <span className="inline-flex h-4 items-end gap-0.5">
                  <span className="eq-bar w-0.5 h-4 bg-black" />
                  <span className="eq-bar w-0.5 h-2.5 bg-black" style={{ animationDelay: "0.2s" }} />
                  <span className="eq-bar w-0.5 h-4 bg-black" style={{ animationDelay: "0.4s" }} />
                </span>
              ) : (
                <Play className="h-5 w-5 translate-x-0.5" />
              )}
            </button>
          )}
        </div>

        <div className="flex flex-col gap-3.5 border-t border-white/10 bg-[var(--bg-well)] p-5">
          <div className="min-w-0">
            {showArtistPrimary && primaryArtist ? (
              <Link
                href={`/artists/${primaryArtist.id}`}
                className="block truncate font-display text-xl font-bold text-white hover:text-[var(--accent)] transition"
              >
                {artistNames}
              </Link>
            ) : spotlightTrack ? (
              <Link
                href={`/tracks/${spotlightTrack.id}`}
                className="block truncate font-display text-xl font-bold text-white hover:text-[var(--accent)] transition"
              >
                {spotlightTrack.name}
              </Link>
            ) : featuredAlbum ? (
              <Link
                href={`/albums/${featuredAlbum.id}`}
                className="block truncate font-display text-xl font-bold text-white hover:text-[var(--accent)] transition"
              >
                {featuredAlbum.name}
              </Link>
            ) : (
              <span className="text-base font-bold text-white">No track found</span>
            )}
            {featuredAlbum && spotlightTrack && (
              <Link
                href={`/albums/${featuredAlbum.id}`}
                className="mt-0.5 block truncate text-sm text-[var(--text-secondary)] hover:text-white transition"
              >
                Album: {featuredAlbum.name}
              </Link>
            )}
          </div>

          {isLiveCurrent && liveDurationMs != null && (
            <div className="space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                  style={{ width: `${liveProgressPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono-num text-xs text-[var(--text-muted)]">
                <span>{formatDurationMs(currentProgressMs)}</span>
                <span>{formatDurationMs(liveDurationMs)}</span>
              </div>
            </div>
          )}

          {showArtistPrimary && spotlightTrack ? (
            <Link
              href={`/tracks/${spotlightTrack.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[var(--bg-card)] px-3.5 py-2.5 hover:border-[var(--accent)]/60 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Artwork
                  src={featuredCover}
                  alt={spotlightTrack.name}
                  size={40}
                  rounded="lg"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-white">
                    {spotlightTrack.name}
                  </div>
                </div>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            </Link>
          ) : (
            primaryArtist && (
              <Link
                href={`/artists/${primaryArtist.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[var(--bg-card)] px-3.5 py-2.5 hover:border-[var(--accent)]/60 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Artwork
                    src={primaryArtist.image}
                    alt={primaryArtist.name}
                    size={40}
                    rounded="full"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-white">
                      {artistNames}
                    </div>
                    {!isLiveCurrent && topArtist && topArtist.artist.id !== primaryArtist.id && (
                      <div className="truncate text-xs text-[var(--text-secondary)]">
                        Top artist overall: {topArtist.artist.name}
                      </div>
                    )}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              </Link>
            )
          )}
        </div>
      </div>
    </section>
  );
}
