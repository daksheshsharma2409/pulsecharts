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
  forceAll?: boolean;
}

export function TopAlbumsSection({ albums, forceAll = false }: TopAlbumsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const showAll = forceAll || expanded;
  const visible = showAll ? albums : albums.slice(0, 8);

  return (
    <section id="albums" aria-labelledby="albums-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Album Collection
          </span>
          <h2 id="albums-heading" className="font-display text-3xl font-bold tracking-tight text-white">
            Top Albums
          </h2>
        </div>

        {!forceAll && albums.length > 8 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 8 <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                View All ({albums.length}) <ChevronDown className="h-4 w-4" />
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
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((item) => {
            const listen = formatListeningTime(item.playedMs);
            return (
              <Link
                key={`${item.position}-${item.album.id}`}
                href={`/albums/${item.album.id}`}
                data-stagger-item
                className="studio-card studio-card-hover group flex flex-col gap-3.5 p-4"
              >
                <div className="relative pr-5">
                  <div
                    aria-hidden="true"
                    className="vinyl-disc-peek absolute right-2 top-2 bottom-2 aspect-square rounded-full border border-white/15 bg-[radial-gradient(circle_at_center,var(--accent)_0%,var(--accent)_14%,#121620_15%,#1b2230_45%,#0b0f17_46%,#141a26_75%,#07090f_100%)] shadow-xl"
                  />
                  <div className="relative z-10 overflow-hidden rounded-xl">
                    <Artwork
                      src={item.album.image}
                      alt={item.album.name}
                      size={240}
                      rounded="lg"
                      className="w-full h-48"
                    />
                    <span className="font-mono-num absolute left-2.5 top-2.5 rounded-full border border-white/25 bg-black/80 px-3 py-0.5 text-xs font-bold text-white backdrop-blur">
                      #{item.position}
                    </span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold text-white group-hover:text-[var(--accent)] transition">
                      {item.album.name}
                    </h3>
                    <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)]">
                      {item.album.artists?.map((a) => a.name).join(", ") || "Various Artists"}
                    </p>
                  </div>
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono-num text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    <Disc3 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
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
