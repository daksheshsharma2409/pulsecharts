"use client";

import Link from "next/link";
import { ArrowUpRight, Play, Sparkles } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { HeroVinylStage } from "@/components/HeroVinylStage";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs, formatListeningTime } from "@/lib/format";
import type { AccentTheme } from "@/lib/storage";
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

  return (
    <section aria-labelledby="overview-heading" className="space-y-0">
      {/* Editorial Masthead Split */}
      <div className="grid grid-cols-1 border border-white/15 bg-[#0f0f13]/75 lg:grid-cols-12">
        {/* Left: Editorial Masthead + Big Number Telemetry */}
        <div
          data-reveal
          className="flex flex-col justify-between gap-8 p-6 sm:p-10 lg:col-span-7 lg:border-r lg:border-white/15"
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Artwork
                  src={user?.image}
                  alt={user?.displayName ?? "Listener"}
                  size={44}
                  rounded="full"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-medium uppercase tracking-widest text-[var(--accent)]">
                      Listening Archive
                    </span>
                    {user?.isPlus && (
                      <span className="inline-flex items-center gap-1 bg-[var(--bg-paper)] px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase text-[var(--ink-paper)]">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> Plus
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {user?.profile?.bio || `stats.fm • ${range} window`}
                  </p>
                </div>
              </div>

              {user?.timezone && (
                <span className="border border-white/15 px-2.5 py-1 font-mono-num text-[11px] text-[var(--text-muted)]">
                  {user.timezone}
                </span>
              )}
            </div>

            <h1
              id="overview-heading"
              className="font-editorial text-5xl leading-[0.95] tracking-tight text-[var(--text-primary)] sm:text-7xl"
            >
              {user?.displayName ? (
                <>
                  {user.displayName}&rsquo;s{" "}
                  <span className="italic text-[var(--accent)]">sonic press.</span>
                </>
              ) : (
                <>
                  Your sound, <span className="italic text-[var(--accent)]">pressed in time.</span>
                </>
              )}
            </h1>
          </div>

          {stats ? (
            <div className="space-y-5">
              <div className="grid grid-cols-2 border border-white/15 sm:grid-cols-4">
                <div className="border-b border-r border-white/15 p-4 sm:border-b-0">
                  <div className="font-mono-num text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Hours
                  </div>
                  <div className="mt-1.5 font-editorial text-4xl text-white">
                    <span data-countup={totalHours}>{totalHours}</span>h
                  </div>
                  <div className="mt-0.5 font-mono-num text-[10px] text-[var(--text-secondary)]">
                    {listening.primary}
                  </div>
                </div>

                <div className="border-b border-white/15 p-4 sm:border-b-0 sm:border-r">
                  <div className="font-mono-num text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Streams
                  </div>
                  <div
                    data-countup={stats.count ?? 0}
                    className="mt-1.5 font-editorial text-4xl text-[var(--accent)]"
                  >
                    {stats.count != null ? stats.count.toLocaleString() : "—"}
                  </div>
                  <div className="mt-0.5 font-mono-num text-[10px] text-[var(--text-secondary)]">
                    avg {formatDurationMs(stats.playedMs?.avg)}
                  </div>
                </div>

                <div className="border-r border-white/15 p-4">
                  <div className="font-mono-num text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Artists
                  </div>
                  <div
                    data-countup={stats.cardinality?.artists ?? 0}
                    className="mt-1.5 font-editorial text-4xl text-white"
                  >
                    {stats.cardinality?.artists ?? "—"}
                  </div>
                  <div className="mt-0.5 font-mono-num text-[10px] text-[var(--text-secondary)]">
                    unique voices
                  </div>
                </div>

                <div className="p-4">
                  <div className="font-mono-num text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                    Tracks
                  </div>
                  <div
                    data-countup={stats.cardinality?.tracks ?? 0}
                    className="mt-1.5 font-editorial text-4xl text-white"
                  >
                    {stats.cardinality?.tracks ?? "—"}
                  </div>
                  <div className="mt-0.5 font-mono-num text-[10px] text-[var(--text-secondary)]">
                    {stats.cardinality?.albums ?? 0} albums
                  </div>
                </div>
              </div>

              {percentiles && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono-num text-[11px] text-[var(--text-muted)]">
                  <span className="uppercase tracking-widest text-[var(--text-secondary)]">
                    Length Percentiles
                  </span>
                  {(["25.0", "50.0", "75.0", "95.0"] as const).map((p) => (
                    <span key={p}>
                      p{Number(p)} <strong className="text-white">{formatDurationMs(percentiles[p])}</strong>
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

        {/* Right: Live 3D Vinyl Turntable Stage + #1 Rotation Callout */}
        <div
          data-reveal
          className="flex flex-col justify-between bg-[#0d0d11]/85 p-6 sm:p-8 lg:col-span-5"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
              ● Live 3D Turntable
            </span>
            <span className="font-mono-num text-[11px] uppercase text-[var(--text-muted)]">
              {range} • drag-tilt
            </span>
          </div>

          <HeroVinylStage
            enabled={enable3D}
            accent={accent}
            isPlaying={isPreviewPlaying}
            labelText={topTrack?.track.name ?? "Nocturne"}
          />

          <div className="space-y-3 border-t border-white/10 pt-4">
            {topTrack && (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Artwork
                    src={topTrack.track.albums?.[0]?.image}
                    alt={topTrack.track.name}
                    size={52}
                    rounded="md"
                  />
                  <div className="min-w-0">
                    <div className="font-mono-num text-[10px] uppercase tracking-widest text-[var(--accent)]">
                      #1 Track
                    </div>
                    <Link
                      href={`/tracks/${topTrack.track.id}`}
                      className="block truncate text-base font-bold text-white hover:text-[var(--accent)]"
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
                className="flex items-center justify-between border border-white/10 bg-black/50 px-3.5 py-2.5 text-xs transition hover:border-[var(--accent)]"
              >
                <span className="truncate text-[var(--text-secondary)]">
                  Top Artist:{" "}
                  <strong className="text-white">{topArtist.artist.name}</strong>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Scroll-Linked Kinetic Marquee Strip (scrubbed by Anime.js onScroll) */}
      {(topArtist || topTrack) && (
        <div className="overflow-hidden border-x border-b border-white/15 bg-[var(--bg-paper)] py-2.5 text-[var(--ink-paper)]">
          <div
            data-scroll-marquee
            className="flex w-max items-center gap-8 whitespace-nowrap px-4 font-mono-num text-xs font-semibold uppercase tracking-widest"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <span key={i} className="inline-flex items-center gap-6">
                <span>★ #1 ARTIST: {topArtist?.artist.name ?? "—"}</span>
                <span>•</span>
                <span>#1 TRACK: {topTrack?.track.name ?? "—"}</span>
                <span>•</span>
                <span>WINDOW: {range.toUpperCase()}</span>
                <span>•</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
