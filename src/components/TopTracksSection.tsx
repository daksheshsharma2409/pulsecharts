"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Play } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs } from "@/lib/format";
import type { TopTrackItem } from "@/types/statsfm";

interface TopTracksSectionProps {
  tracks: TopTrackItem[];
  activeTrackId: number | null;
  isAudioPlaying: boolean;
  forceAll?: boolean;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function TopTracksSection({
  tracks,
  activeTrackId,
  isAudioPlaying,
  forceAll = false,
  onPlayPreview,
}: TopTracksSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const showAll = forceAll || expanded;
  const visible = showAll ? tracks : tracks.slice(0, 10);

  return (
    <section id="tracks" aria-labelledby="tracks-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Track Rotation
          </span>
          <h2 id="tracks-heading" className="font-display text-3xl font-bold tracking-tight text-white">
            Top Tracks
          </h2>
        </div>

        {!forceAll && tracks.length > 10 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 10 <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                View All ({tracks.length}) <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>

      {tracks.length === 0 ? (
        <SectionEmptyCard
          title="No top tracks available"
          message="Top tracks could not be found for this user or time window."
        />
      ) : (
        <div
          data-stagger-group="tracks"
          className="studio-card divide-y divide-white/[0.08] overflow-hidden"
        >
          {visible.map((item) => {
            const album = item.track.albums?.[0];
            const previewUrl =
              item.track.spotifyPreview ?? item.track.appleMusicPreview ?? null;
            const artistNames = item.track.artists.map((a) => a.name).join(", ");
            const isCurrentTrack = activeTrackId === item.track.id;
            const isPlaying = isCurrentTrack && isAudioPlaying;

            return (
              <div
                key={`${item.position}-${item.track.id}`}
                data-stagger-item
                className={`group flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-white/[0.05] sm:gap-5 sm:px-6 ${
                  isCurrentTrack ? "bg-[var(--accent-soft)]" : ""
                }`}
              >
                <span className="font-mono-num w-8 shrink-0 text-right text-sm font-bold text-[var(--text-secondary)] group-hover:text-[var(--accent)]">
                  {String(item.position).padStart(2, "0")}
                </span>

                <Link href={`/tracks/${item.track.id}`} className="shrink-0">
                  <Artwork
                    src={album?.image}
                    alt={item.track.name}
                    size={54}
                    rounded="lg"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/tracks/${item.track.id}`}
                      className="truncate text-base font-bold text-white group-hover:text-[var(--accent)] transition"
                    >
                      {item.track.name}
                    </Link>
                    {item.track.explicit && (
                      <span
                        title="Explicit"
                        className="shrink-0 rounded bg-white/15 px-1.5 py-0.5 font-mono-num text-[10px] font-bold text-white"
                      >
                        E
                      </span>
                    )}
                    {isPlaying && (
                      <span className="inline-flex h-3.5 items-end gap-0.5" aria-label="Playing preview">
                        <span className="eq-bar w-0.5 h-3.5 bg-[var(--accent)]" />
                        <span className="eq-bar w-0.5 h-2.5 bg-[var(--accent)]" style={{ animationDelay: "0.2s" }} />
                        <span className="eq-bar w-0.5 h-3.5 bg-[var(--accent)]" style={{ animationDelay: "0.4s" }} />
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 truncate text-sm text-[var(--text-secondary)]">
                    {item.track.artists.map((artist, i) => (
                      <span key={artist.id}>
                        <Link
                          href={`/artists/${artist.id}`}
                          className="hover:text-white transition"
                        >
                          {artist.name}
                        </Link>
                        {i < item.track.artists.length - 1 ? ", " : ""}
                      </span>
                    ))}
                    {album && (
                      <>
                        <span className="text-[var(--text-muted)]">•</span>
                        <Link
                          href={`/albums/${album.id}`}
                          className="truncate text-[var(--text-muted)] hover:text-white"
                        >
                          {album.name}
                        </Link>
                      </>
                    )}
                  </div>
                </div>

                <div className="hidden items-center gap-3 sm:flex">
                  {item.streams != null && (
                    <span className="font-mono-num rounded-full bg-white/[0.08] px-3 py-1 text-xs font-medium text-white">
                      {item.streams} plays
                    </span>
                  )}
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <span className="font-mono-num w-12 shrink-0 text-right text-sm text-[var(--text-secondary)]">
                  {formatDurationMs(item.track.durationMs)}
                </span>

                {previewUrl ? (
                  <button
                    type="button"
                    data-audio-control
                    onClick={() =>
                      onPlayPreview({
                        id: item.track.id,
                        name: item.track.name,
                        artistNames: artistNames || "Unknown Artist",
                        image: album?.image ?? null,
                        previewUrl,
                      })
                    }
                    aria-label={
                      isPlaying
                        ? `Pause 30s preview of ${item.track.name}`
                        : `Play 30s preview of ${item.track.name}`
                    }
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition cursor-pointer ${
                      isPlaying
                        ? "border-[var(--accent)] bg-[var(--accent)] text-black"
                        : isCurrentTrack
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-black"
                          : "border-white/20 bg-white/[0.06] text-white hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black"
                    }`}
                  >
                    {isPlaying ? (
                      <span className="inline-flex h-3.5 items-end gap-0.5">
                        <span className="eq-bar w-0.5 h-3.5 bg-black" />
                        <span className="eq-bar w-0.5 h-2 bg-black" style={{ animationDelay: "0.2s" }} />
                        <span className="eq-bar w-0.5 h-3.5 bg-black" style={{ animationDelay: "0.4s" }} />
                      </span>
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" />
                    )}
                  </button>
                ) : (
                  <span className="h-10 w-10 shrink-0" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
