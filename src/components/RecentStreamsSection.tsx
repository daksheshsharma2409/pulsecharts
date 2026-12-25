"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Clock, Play } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import type { PreviewTrackInfo } from "@/components/AudioPreviewBar";
import { SectionEmptyCard } from "@/components/StateCards";
import { formatDurationMs, formatRelativeTime } from "@/lib/format";
import type { RecentStreamItem } from "@/types/statsfm";

interface RecentStreamsSectionProps {
  streams: RecentStreamItem[];
  lastFetchedAt: number | null;
  activeTrackId: number | null;
  isAudioPlaying: boolean;
  onPlayPreview: (preview: PreviewTrackInfo) => void;
}

export function RecentStreamsSection({
  streams,
  lastFetchedAt,
  activeTrackId,
  isAudioPlaying,
  onPlayPreview,
}: RecentStreamsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? streams : streams.slice(0, 8);

  return (
    <section id="recent" aria-labelledby="recent-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              Live History • Syncs every 3m
            </span>
            {lastFetchedAt && (
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                ({formatRelativeTime(lastFetchedAt)})
              </span>
            )}
          </div>
          <h2 id="recent-heading" className="font-display text-3xl font-bold tracking-tight text-white">
            Recently Played
          </h2>
        </div>

        {streams.length > 8 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Latest 8 <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                View All ({streams.length}) <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>

      {streams.length === 0 ? (
        <SectionEmptyCard
          title="No recent streams available"
          message="Recently played tracks are empty or set to private on this stats.fm profile."
        />
      ) : (
        <div
          data-stagger-group="recent"
          className="studio-card divide-y divide-white/[0.08] overflow-hidden"
        >
          {visible.map((item, idx) => {
            const album = item.track.albums?.[0];
            const previewUrl =
              item.track.spotifyPreview ?? item.track.appleMusicPreview ?? null;
            const artistNames = item.track.artists.map((a) => a.name).join(", ");
            const isCurrentTrack = activeTrackId === item.track.id;
            const isPlaying = isCurrentTrack && isAudioPlaying;

            return (
              <div
                key={`${item.endTime ?? idx}-${item.track.id}-${idx}`}
                data-stagger-item
                className={`group flex items-center gap-3.5 px-4 py-3.5 transition hover:bg-white/[0.05] sm:gap-5 sm:px-6 ${
                  isCurrentTrack ? "bg-[var(--accent-soft)]" : ""
                }`}
              >
                <Link href={`/tracks/${item.track.id}`} className="shrink-0">
                  <Artwork
                    src={album?.image}
                    alt={item.track.name}
                    size={50}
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
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 truncate text-sm text-[var(--text-secondary)]">
                    {item.track.artists.map((artist, i) => (
                      <span key={`${artist.id}-${i}`}>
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

                <div className="hidden items-center gap-1.5 text-xs sm:text-sm text-[var(--text-secondary)] sm:flex shrink-0">
                  <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="font-mono-num">{formatRelativeTime(item.endTime)}</span>
                </div>

                <span className="hidden md:inline-block font-mono-num w-12 shrink-0 text-right text-sm text-[var(--text-muted)]">
                  {formatDurationMs(item.durationMs ?? item.track.durationMs)}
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
