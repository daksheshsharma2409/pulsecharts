"use client";

import Link from "next/link";
import { ArrowUpRight, Clock3, Disc3, Headphones, Play, Sparkles, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { SonicOrbStage } from "@/components/SonicOrbStage";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs, formatListeningTime } from "@/lib/format";
import type { AccentTheme } from "@/lib/storage";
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
  accent: AccentTheme;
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
  accent,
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
    <section aria-labelledby="overview-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Left: Clean Editorial Summary + 4 Solid Stat Tiles */}
      <div data-reveal className="flex flex-col justify-between gap-6 lg:col-span-7">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Artwork
              src={user?.image}
              alt={user?.displayName ?? "Listener"}
              size={52}
              rounded="full"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  {activeRangeMeta.windowLabel}
                </span>
                {user?.isPlus && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold)]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--gold)]">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Plus
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-[var(--text-secondary)]">
                {user?.profile?.bio || activeRangeMeta.notes}
              </p>
            </div>
          </div>

          <h1
            id="overview-heading"
            className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl"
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
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="studio-card p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <Clock3 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Listening
                </div>
                <div className="mt-2 font-display text-3xl font-bold text-white">
                  <span data-countup={totalHours}>{totalHours}</span>h
                </div>
                <div className="mt-0.5 font-mono-num text-[11px] text-[var(--text-secondary)]">
                  {listening.primary}
                </div>
              </div>

              <div className="studio-card p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <Headphones className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  Streams
                </div>
                <div
                  data-countup={stats.count ?? 0}
                  className="mt-2 font-display text-3xl font-bold text-[var(--accent)]"
                >
                  {stats.count != null ? stats.count.toLocaleString() : "—"}
                </div>
                <div className="mt-0.5 font-mono-num text-[11px] text-[var(--text-secondary)]">
                  avg {formatDurationMs(stats.playedMs?.avg)}
                </div>
              </div>

              <div className="studio-card p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <Users className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                  Artists
                </div>
                <div
                  data-countup={stats.cardinality?.artists ?? 0}
                  className="mt-2 font-display text-3xl font-bold text-white"
                >
                  {stats.cardinality?.artists ?? "—"}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  unique voices
                </div>
              </div>

              <div className="studio-card p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
                  <Disc3 className="h-3.5 w-3.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                  Tracks
                </div>
                <div
                  data-countup={stats.cardinality?.tracks ?? 0}
                  className="mt-2 font-display text-3xl font-bold text-white"
                >
                  {stats.cardinality?.tracks ?? "—"}
                </div>
                <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  {stats.cardinality?.albums ?? 0} albums
                </div>
              </div>
            </div>

            {percentiles && (
              <div className="studio-card flex flex-wrap items-center gap-x-5 gap-y-1.5 px-4 py-2.5 text-xs text-[var(--text-muted)]">
                <span className="font-medium text-[var(--text-secondary)]">
                  Duration Percentiles:
                </span>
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

      {/* Right: Dedicated Framed 3D Shader Orb + #1 Spotlight Dock */}
      <div
        data-reveal
        className="studio-card flex flex-col justify-between overflow-hidden lg:col-span-5"
      >
        <div className="relative bg-[radial-gradient(circle_at_center,var(--accent-soft),transparent_70%)] px-4 pt-4">
          <div className="flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              Acoustic Shader
            </span>
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              {range}
            </span>
          </div>

          <SonicOrbStage
            enabled={enable3D}
            accent={accent}
            isPlaying={isPreviewPlaying}
          />
        </div>

        <div className="space-y-2.5 border-t border-white/10 bg-[var(--bg-well)] p-4">
          {topTrack && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Artwork
                  src={topTrack.track.albums?.[0]?.image}
                  alt={topTrack.track.name}
                  size={46}
                  rounded="lg"
                />
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    #1 Track
                  </div>
                  <Link
                    href={`/tracks/${topTrack.track.id}`}
                    className="block truncate text-sm font-bold text-white hover:text-[var(--accent)] transition"
                  >
                    {topTrack.track.name}
                  </Link>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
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
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-black transition hover:scale-105 cursor-pointer"
                >
                  <Play className="h-4 w-4 translate-x-0.5" />
                </button>
              )}
            </div>
          )}

          {topArtist && (
            <Link
              href={`/artists/${topArtist.artist.id}`}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[var(--bg-card)] px-3.5 py-2 text-xs hover:border-[var(--accent)]/50 transition"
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
