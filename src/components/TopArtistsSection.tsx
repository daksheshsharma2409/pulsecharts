"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import { formatCompactNumber } from "@/lib/format";
import type { TopArtistItem } from "@/types/statsfm";

interface TopArtistsSectionProps {
  artists: TopArtistItem[];
}

export function TopArtistsSection({ artists }: TopArtistsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? artists : artists.slice(0, 8);

  return (
    <section id="artists" aria-labelledby="artists-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Artists Ranking
          </span>
          <h2 id="artists-heading" className="font-display text-2xl font-bold tracking-tight">
            Top Artists
          </h2>
        </div>

        {artists.length > 8 && (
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
                View All ({artists.length}) <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      {artists.length === 0 ? (
        <SectionEmptyCard
          title="No top artists available"
          message="This user either has private top artists or no listening data for the selected time window."
        />
      ) : (
        <div
          data-stagger-group="artists"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {visible.map((item) => (
            <Link
              key={`${item.position}-${item.artist.id}`}
              href={`/artists/${item.artist.id}`}
              data-stagger-item
              data-sway-hover
              className="glass-panel glass-panel-hover group flex flex-col justify-between gap-4 rounded-2xl p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="relative">
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={68}
                    rounded="full"
                    className="transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="font-mono-num absolute -bottom-1 -left-1 flex h-6 min-w-6 items-center justify-center rounded-full border border-white/20 bg-[#07090d] px-1.5 text-[11px] font-bold text-white">
                    #{item.position}
                  </span>
                </div>
                <IndicatorBadge indicator={item.indicator} />
              </div>

              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-white group-hover:text-[var(--accent)] transition">
                  {item.artist.name}
                </h3>
                <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                  <span className="font-mono-num">
                    {formatCompactNumber(item.artist.followers)} followers
                  </span>
                </div>
                {item.streams != null && (
                  <div className="mt-1 font-mono-num text-[11px] text-[var(--accent)]">
                    {item.streams.toLocaleString()} streams
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3">
                <div className="flex flex-wrap gap-1">
                  {(item.artist.genres ?? []).slice(0, 2).map((genre) => (
                    <span
                      key={genre}
                      className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] capitalize text-[var(--text-secondary)]"
                    >
                      {genre}
                    </span>
                  ))}
                  {(!item.artist.genres || item.artist.genres.length === 0) && (
                    <span className="text-[10px] text-[var(--text-muted)]">No genre tags</span>
                  )}
                </div>

                {item.artist.spotifyPopularity != null && (
                  <div className="flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full bg-[var(--accent)]"
                        style={{ width: `${Math.min(100, item.artist.spotifyPopularity)}%` }}
                      />
                    </div>
                    <span className="font-mono-num text-[10px] text-[var(--text-muted)]">
                      {item.artist.spotifyPopularity} pop
                    </span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
