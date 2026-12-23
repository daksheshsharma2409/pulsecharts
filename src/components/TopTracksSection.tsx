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
  showExplicit: boolean;
  activeTrackId: number | null;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function TopTracksSection({
  tracks,
  showExplicit,
  activeTrackId,
  onPlayPreview,
}: TopTracksSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? tracks : tracks.slice(0, 12);

  return (
    <section id="tracks" aria-labelledby="tracks-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            02 / Tape Deck Rotation
          </span>
          <h2 id="tracks-heading" className="font-editorial text-4xl sm:text-5xl tracking-tight text-white">
            Top <span className="italic text-[var(--text-secondary)]">Tracks</span>
          </h2>
        </div>

        {tracks.length > 12 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-black/50 px-4 py-2 font-mono-num text-xs font-medium text-white hover:border-[var(--accent)] hover:text-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 12 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show All {tracks.length} <ChevronDown className="h-3.5 w-3.5" />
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
          className="press-panel divide-y divide-white/10 overflow-hidden"
        >
          {visible.map((item) => {
            const album = item.track.albums?.[0];
            const previewUrl =
              item.track.spotifyPreview ?? item.track.appleMusicPreview ?? null;
            const artistNames = item.track.artists.map((a) => a.name).join(", ");
            const isPlaying = activeTrackId === item.track.id;

            return (
              <div
                key={`${item.position}-${item.track.id}`}
                data-stagger-item
                className={`group flex items-center gap-3 px-4 py-3.5 transition hover:bg-white/[0.04] sm:gap-5 sm:px-6 ${
                  isPlaying ? "bg-[var(--accent-soft)]" : ""
                }`}
              >
                <span className="font-mono-num w-7 shrink-0 text-right text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--accent)]">
                  {String(item.position).padStart(2, "0")}
                </span>

                <Link href={`/tracks/${item.track.id}`} className="shrink-0">
                  <Artwork
                    src={album?.image}
                    alt={item.track.name}
                    size={48}
                    rounded="md"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/tracks/${item.track.id}`}
                      className="truncate text-sm sm:text-base font-semibold text-white group-hover:text-[var(--accent)] transition"
                    >
                      {item.track.name}
                    </Link>
                    {showExplicit && item.track.explicit && (
                      <span
                        title="Explicit"
                        className="shrink-0 border border-white/25 px-1 font-mono-num text-[9px] font-bold text-white/80"
                      >
                        E
                      </span>
                    )}
                    {isPlaying && (
                      <span className="inline-flex h-3 items-end gap-0.5" aria-label="Playing preview">
                        <span className="eq-bar w-0.5 h-3 bg-[var(--accent)]" />
                        <span className="eq-bar w-0.5 h-2 bg-[var(--accent)]" style={{ animationDelay: "0.2s" }} />
                        <span className="eq-bar w-0.5 h-3 bg-[var(--accent)]" style={{ animationDelay: "0.4s" }} />
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 truncate text-xs text-[var(--text-secondary)]">
                    {item.track.artists.map((artist, i) => (
                      <span key={artist.id}>
                        <Link
                          href={`/artists/${artist.id}`}
                          className="hover:text-white underline decoration-white/15 underline-offset-2"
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
                    <span className="font-mono-num border border-white/10 px-2.5 py-0.5 text-[11px] text-[var(--text-secondary)]">
                      {item.streams} plays
                    </span>
                  )}
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <span className="font-mono-num w-12 shrink-0 text-right text-xs text-[var(--text-muted)]">
                  {formatDurationMs(item.track.durationMs)}
                </span>

                {previewUrl ? (
                  <button
                    type="button"
                    onClick={() =>
                      onPlayPreview({
                        id: item.track.id,
                        name: item.track.name,
                        artistNames: artistNames || "Unknown Artist",
                        image: album?.image ?? null,
                        previewUrl,
                      })
                    }
                    aria-label={`Play 30s preview of ${item.track.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 translate-x-0.5" />
                  </button>
                ) : (
                  <span className="h-9 w-9 shrink-0" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
