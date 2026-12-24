"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, Disc3, Headphones, Play, Sparkles, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { SonicOrbStage } from "@/components/SonicOrbStage";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs, formatListeningTime } from "@/lib/format";
import {
  RANGE_OPTIONS,
  type StatsFmUser,
  type StatsRange,
  type StreamStats,
  type TopArtistItem,
  type TopTrackItem,
} from "@/types/statsfm";

interface StatsOverviewProps {
  user: StatsFmUser | null;
  stats: StreamStats | null;
  topArtist: TopArtistItem | null;
  topTrack: TopTrackItem | null;
  range: StatsRange;
  enable3D: boolean;
  isPreviewPlaying: boolean;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function StatsOverview({
  user,
  stats,
  topArtist,
  topTrack,
  range,
  enable3D,
  isPreviewPlaying,
  onPlayPreview,
}: StatsOverviewProps) {
  const listening = formatListeningTime(stats?.durationMs ?? stats?.playedMs?.sum);
  const percentiles = stats?.playedMs?.percentiles?.values;
  const trackPreviewUrl =
    topTrack?.track.spotifyPreview ?? topTrack?.track.appleMusicPreview ?? null;
  const totalHours = Math.floor((stats?.durationMs ?? stats?.playedMs?.sum ?? 0) / 3_600_000);
  const activeRangeMeta =
    RANGE_OPTIONS.find((opt) => opt.value === range) ?? RANGE_OPTIONS[1];

  return (
    <section
      aria-labelledby="overview-heading"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch"
    >
      {/* Left: High-Contrast Summary + 2x2 Big Metric Cards */}
      <div data-reveal className="flex flex-col justify-between gap-6 lg:col-span-7">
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
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="studio-card p-5">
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

              <div className="studio-card p-5">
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

              <div className="studio-card p-5">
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

              <div className="studio-card p-5">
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

            {percentiles && (
              <div className="studio-card flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 text-sm text-[var(--text-secondary)]">
                <span className="font-semibold text-white">Track Length Percentiles:</span>
                {(["25.0", "50.0", "75.0", "95.0"] as const).map((p) => (
                  <span key={p} className="font-mono-num">
                    p{Number(p)}{" "}
                    <strong className="text-white">{formatDurationMs(percentiles[p])}</strong>
                  </span>
                ))}
              </div>
            )}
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

      {/* Right: 3D Acoustic Orb + Clear #1 Rotation Card */}
      <div
        data-reveal
        className="studio-card flex flex-col justify-between overflow-hidden lg:col-span-5"
      >
        <div className="relative bg-[radial-gradient(circle_at_center,var(--accent-soft),transparent_70%)] px-5 pt-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse" />
              3D Acoustic Orb
            </span>
            <span className="font-mono-num text-xs text-[var(--text-secondary)]">
              {activeRangeMeta.label}
            </span>
          </div>

          <SonicOrbStage enabled={enable3D} isPlaying={isPreviewPlaying} />
        </div>

        <div className="space-y-3 border-t border-white/10 bg-[var(--bg-well)] p-5">
          {topTrack && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <Artwork
                  src={topTrack.track.albums?.[0]?.image}
                  alt={topTrack.track.name}
                  size={54}
                  rounded="lg"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                    #1 Top Track
                  </div>
                  <Link
                    href={`/tracks/${topTrack.track.id}`}
                    className="block truncate text-base font-bold text-white hover:text-[var(--accent)] transition"
                  >
                    {topTrack.track.name}
                  </Link>
                  <div className="truncate text-sm text-[var(--text-secondary)]">
                    {topTrack.track.artists.map((a) => a.name).join(", ")}
                  </div>
                </div>
              </div>

              {trackPreviewUrl && (
                <button
                  type="button"
                  onClick={() =>
                    onPlayPreview({
                      id: topTrack.track.id,
                      name: topTrack.track.name,
                      artistNames: topTrack.track.artists.map((a) => a.name).join(", "),
                      image: topTrack.track.albums?.[0]?.image ?? null,
                      previewUrl: trackPreviewUrl,
                    })
                  }
                  aria-label={`Play preview of ${topTrack.track.name}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-black transition hover:scale-105 cursor-pointer"
                >
                  <Play className="h-5 w-5 translate-x-0.5" />
                </button>
              )}
            </div>
          )}

          {topArtist && (
            <Link
              href={`/artists/${topArtist.artist.id}`}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[var(--bg-card)] px-4 py-2.5 text-sm hover:border-[var(--accent)]/60 transition"
            >
              <span className="truncate text-[var(--text-secondary)]">
                #1 Artist: <strong className="text-white">{topArtist.artist.name}</strong>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
