"use client";

import Link from "next/link";
import { Clock3, Disc, Headphones, Mic2, Play, Sparkles, UserCheck } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatCompactNumber, formatDurationMs, formatListeningTime } from "@/lib/format";
import type {
  StatsFmUser,
  StatsRange,
  StreamStats,
  TopArtistItem,
  TopTrackItem,
} from "@/types/statsfm";

interface StatsOverviewProps {
  user: StatsFmUser | null;
  stats: StreamStats | null;
  topArtist: TopArtistItem | null;
  topTrack: TopTrackItem | null;
  range: StatsRange;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function StatsOverview({
  user,
  stats,
  topArtist,
  topTrack,
  range,
  onPlayPreview,
}: StatsOverviewProps) {
  const listening = formatListeningTime(stats?.durationMs ?? stats?.playedMs?.sum);
  const percentiles = stats?.playedMs?.percentiles?.values;
  const trackPreviewUrl =
    topTrack?.track.spotifyPreview ?? topTrack?.track.appleMusicPreview ?? null;

  return (
    <section aria-labelledby="overview-heading" className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: User Identity & Stream Telemetry */}
        <div
          data-reveal
          className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-7"
        >
          <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[var(--accent-soft)] blur-3xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 h-full">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <Artwork
                  src={user?.image}
                  alt={user?.displayName ?? "Listener"}
                  size={64}
                  rounded="full"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h1 id="overview-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                      {user?.displayName ?? "Listening Studio"}
                    </h1>
                    {user?.isPlus && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--gold)]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--gold)]">
                        <Sparkles className="h-3 w-3" aria-hidden="true" /> Plus
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {user?.profile?.bio || `stats.fm window • ${range}`}
                  </p>
                </div>
              </div>

              {user?.timezone && (
                <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono-num text-[11px] text-[var(--text-secondary)]">
                  {user.timezone}
                </span>
              )}
            </div>

            {stats ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <Clock3 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    Listening Time
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-bold text-white">
                    {listening.primary}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {listening.secondary}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/35 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <Headphones className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    Total Streams
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-bold text-white">
                    {stats.count != null ? stats.count.toLocaleString() : "—"}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    Avg {formatDurationMs(stats.playedMs?.avg)} / track
                  </div>
                </div>

                <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-black/35 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                    <UserCheck className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    Variety
                  </div>
                  <div className="mt-2 font-mono-num text-2xl font-bold text-white">
                    {formatCompactNumber(stats.cardinality?.artists)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                    {formatCompactNumber(stats.cardinality?.tracks)} tracks •{" "}
                    {formatCompactNumber(stats.cardinality?.albums)} albums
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

            {percentiles && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3 text-[11px] text-[var(--text-muted)]">
                <span className="font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Track Length Percentiles
                </span>
                {(["25.0", "50.0", "75.0", "95.0"] as const).map((p) => (
                  <span key={p} className="font-mono-num">
                    p{Number(p)}: <strong className="text-white">{formatDurationMs(percentiles[p])}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: #1 Spotlight Card (Swaying Vinyl Showcase) */}
        <div
          data-reveal
          data-sway
          className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-7 lg:col-span-5 flex flex-col justify-between gap-5"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[var(--accent)]">
              <Disc className="h-3.5 w-3.5 vinyl-spin" aria-hidden="true" />
              #1 Heavy Rotation
            </span>
            <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
              {range.toUpperCase()}
            </span>
          </div>

          {topTrack ? (
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                <Artwork
                  src={topTrack.track.albums?.[0]?.image ?? topArtist?.artist.image}
                  alt={topTrack.track.name}
                  size={104}
                  rounded="xl"
                  className="shadow-xl"
                />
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
                    className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-black shadow-lg transition hover:scale-105 cursor-pointer"
                  >
                    <Play className="h-4 w-4 translate-x-0.5" />
                  </button>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Top Track
                </div>
                <Link
                  href={`/tracks/${topTrack.track.id}`}
                  className="font-display mt-0.5 block truncate text-xl font-bold text-white hover:text-[var(--accent)] transition"
                >
                  {topTrack.track.name}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                  {topTrack.track.artists.map((artist, i) => (
                    <span key={artist.id}>
                      <Link
                        href={`/artists/${artist.id}`}
                        className="hover:text-white underline decoration-white/20 underline-offset-2"
                      >
                        {artist.name}
                      </Link>
                      {i < topTrack.track.artists.length - 1 ? ", " : ""}
                    </span>
                  ))}
                </div>
                <div className="mt-2 font-mono-num text-[11px] text-[var(--text-muted)]">
                  {formatDurationMs(topTrack.track.durationMs)}
                  {topTrack.streams != null ? ` • ${topTrack.streams} streams` : ""}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              No #1 track found for this range.
            </p>
          )}

          {topArtist && (
            <Link
              href={`/artists/${topArtist.artist.id}`}
              className="glass-panel-hover flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Artwork
                  src={topArtist.artist.image}
                  alt={topArtist.artist.name}
                  size={42}
                  rounded="full"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    <Mic2 className="h-3 w-3 text-[var(--gold)]" aria-hidden="true" />
                    #1 Artist
                  </div>
                  <div className="truncate text-sm font-semibold text-white">
                    {topArtist.artist.name}
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-mono-num text-xs text-[var(--accent)]">
                Explore →
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
