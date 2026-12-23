"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import { formatListeningTime } from "@/lib/format";
import type { TopAlbumItem } from "@/types/statsfm";

interface TopAlbumsSectionProps {
  albums: TopAlbumItem[];
}

export function TopAlbumsSection({ albums }: TopAlbumsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? albums : albums.slice(0, 8);

  return (
    <section id="albums" aria-labelledby="albums-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            03 / Vinyl Sleeve Shelf
          </span>
          <h2 id="albums-heading" className="font-editorial text-4xl sm:text-5xl tracking-tight text-white">
            Pressed <span className="italic text-[var(--text-secondary)]">Albums</span>
          </h2>
        </div>

        {albums.length > 8 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-black/50 px-4 py-2 font-mono-num text-xs font-medium text-white hover:border-[var(--accent)] hover:text-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 8 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show All {albums.length} <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      {albums.length === 0 ? (
        <SectionEmptyCard
          title="No top albums available"
          message="No album charts were returned for this user and range."
        />
      ) : (
        <div
          data-stagger-group="albums"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((item) => {
            const listen = formatListeningTime(item.playedMs);
            return (
              <Link
                key={`${item.position}-${item.album.id}`}
                href={`/albums/${item.album.id}`}
                data-stagger-item
                className="press-panel press-panel-hover group flex flex-col gap-4 p-4"
              >
                {/* Vinyl Jacket + Peeking Vinyl Record on Hover */}
                <div className="relative pr-6">
                  <div
                    aria-hidden="true"
                    className="vinyl-disc-peek absolute right-2 top-2 bottom-2 aspect-square rounded-full border border-white/15 bg-[radial-gradient(circle_at_center,#c8ff00_0%,#c8ff00_14%,#141418_15%,#1c1c22_42%,#0c0c0f_43%,#16161b_72%,#0a0a0d_100%)] shadow-xl"
                  />
                  <div className="relative z-10 overflow-hidden bg-black">
                    <Artwork
                      src={item.album.image}
                      alt={item.album.name}
                      size={220}
                      rounded="md"
                      className="w-full h-48 border-white/15"
                    />
                    <span className="font-mono-num absolute left-2 top-2 bg-[var(--bg-paper)] px-2 py-0.5 text-[11px] font-bold text-[var(--ink-paper)]">
                      #{String(item.position).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-white group-hover:text-[var(--accent)] transition">
                      {item.album.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {item.album.artists?.map((a) => a.name).join(", ") || "Various Artists"}
                    </p>
                  </div>
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono-num text-[11px] text-[var(--text-muted)]">
                  <span className="text-[var(--text-secondary)]">
                    {item.streams != null
                      ? `${item.streams} streams`
                      : `${item.album.totalTracks ?? "—"} tracks`}
                  </span>
                  {item.playedMs != null && <span>{listen.primary}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
