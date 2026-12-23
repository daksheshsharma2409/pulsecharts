"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Disc3 } from "lucide-react";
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
    <section id="albums" aria-labelledby="albums-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Sleeve Collection
          </span>
          <h2 id="albums-heading" className="font-display text-2xl font-bold tracking-tight">
            Top Albums
          </h2>
        </div>

        {albums.length > 8 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-white/30 hover:text-white cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 8 <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                View All ({albums.length}) <ChevronDown className="h-3.5 w-3.5" />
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
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((item) => {
            const listen = formatListeningTime(item.playedMs);
            return (
              <Link
                key={`${item.position}-${item.album.id}`}
                href={`/albums/${item.album.id}`}
                data-stagger-item
                data-sway-hover
                className="glass-panel glass-panel-hover group flex flex-col gap-3 rounded-2xl p-4"
              >
                <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-black/40 p-2">
                  <Artwork
                    src={item.album.image}
                    alt={item.album.name}
                    size={180}
                    rounded="lg"
                    className="w-full h-44 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="font-mono-num absolute left-3 top-3 rounded-full border border-white/20 bg-black/75 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur">
                    #{item.position}
                  </span>
                  <div className="absolute right-3 top-3">
                    <IndicatorBadge indicator={item.indicator} />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-white group-hover:text-[var(--accent)] transition">
                    {item.album.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                    {item.album.artists?.map((a) => a.name).join(", ") || "Various Artists"}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1 font-mono-num text-[var(--text-secondary)]">
                    <Disc3 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    {item.streams != null ? `${item.streams} streams` : `${item.album.totalTracks ?? "—"} tracks`}
                  </span>
                  {item.playedMs != null && (
                    <span className="font-mono-num">{listen.primary}</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
