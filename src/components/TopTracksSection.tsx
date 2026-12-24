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
  const visible = expanded ? tracks : tracks.slice(0, 10);

  return (
    <section id="tracks" aria-labelledby="tracks-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            02 • Rotation
          </span>
          <h2 id="tracks-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Top Tracks
          </h2>
        </div>

        {tracks.length > 10 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-white/30 hover:text-white transition cursor-pointer"
          >
            {expanded ? (
              <>
                Top 10 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                All ({tracks.length}) <ChevronDown className="h-3.5 w-3.5" />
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
          className="studio-card divide-y divide-white/[0.06] overflow-hidden"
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
                className={`group flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.04] ${
                  isPlaying ? "bg-[var(--accent-soft)]" : ""
                }`}
              >
                <span className="font-mono-num w-6 shrink-0 text-right text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--accent)]">
                  {String(item.position).padStart(2, "0")}
                </span>

                <Link href={`/tracks/${item.track.id}`} className="shrink-0">
                  <Artwork
                    src={album?.image}
                    alt={item.track.name}
                    size={44}
                    rounded="md"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/tracks/${item.track.id}`}
                      className="truncate text-sm font-semibold text-white group-hover:text-[var(--accent)] transition"
                    >
                      {item.track.name}
                    </Link>
                    {showExplicit && item.track.explicit && (
                      <span
                        title="Explicit"
                        className="shrink-0 rounded bg-white/15 px-1.5 font-mono-num text-[9px] font-bold text-white/85"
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
                          className="hover:text-white transition"
                        >
                          {artist.name}
                        </Link>
                        {i < item.track.artists.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="hidden items-center gap-2 sm:flex">
                  {item.streams != null && (
                    <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                      {item.streams}×
                    </span>
                  )}
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <span className="font-mono-num w-10 shrink-0 text-right text-xs text-[var(--text-muted)]">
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
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-black transition cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 translate-x-0.5" />
                  </button>
                ) : (
                  <span className="h-8 w-8 shrink-0" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
