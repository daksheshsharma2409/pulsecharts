"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronUp, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import { formatCompactNumber } from "@/lib/format";
import type { TopArtistItem } from "@/types/statsfm";

interface TopArtistsSectionProps {
  artists: TopArtistItem[];
}

export function TopArtistsSection({ artists }: TopArtistsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const podium = artists.slice(0, 3);
  const rest = expanded ? artists.slice(3) : artists.slice(3, 11);

  return (
    <section id="artists" aria-labelledby="artists-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            01 • Most Played
          </span>
          <h2 id="artists-heading" className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Top Artists
          </h2>
        </div>

        {artists.length > 11 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-white/30 hover:text-white transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 11 <ChevronUp className="h-3.5 w-3.5" />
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
        <div className="space-y-4">
          {/* Top 3 Swaying Podium Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {podium.map((item) => (
              <Link
                key={`podium-${item.position}-${item.artist.id}`}
                href={`/artists/${item.artist.id}`}
                data-sway
                className="studio-card studio-card-hover group flex flex-col justify-between gap-4 p-5"
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-3xl font-extrabold text-[var(--accent)]">
                    #{item.position}
                  </span>
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <div className="flex items-center gap-4">
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={76}
                    rounded="full"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold text-white group-hover:text-[var(--accent)] transition">
                      {item.artist.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                      <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      <span className="font-mono-num">
                        {formatCompactNumber(item.artist.followers)} followers
                      </span>
                    </div>
                    {item.streams != null && (
                      <div className="mt-1 font-mono-num text-xs text-[var(--accent)]">
                        {item.streams.toLocaleString()} streams
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.artist.genres ?? []).slice(0, 2).map((genre) => (
                      <span
                        key={genre}
                        className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] font-medium capitalize text-[var(--text-secondary)]"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent)]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>

          {/* Remaining Ranked Artists */}
          {rest.length > 0 && (
            <div
              data-stagger-group="artists"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              {rest.map((item) => (
                <Link
                  key={`${item.position}-${item.artist.id}`}
                  href={`/artists/${item.artist.id}`}
                  data-stagger-item
                  className="studio-card studio-card-hover group flex items-center gap-3 p-3.5"
                >
                  <span className="font-mono-num w-6 shrink-0 text-xs font-semibold text-[var(--text-muted)]">
                    #{item.position}
                  </span>
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={44}
                    rounded="full"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-white group-hover:text-[var(--accent)]">
                      {item.artist.name}
                    </div>
                    <div className="mt-0.5 font-mono-num text-[11px] text-[var(--text-muted)]">
                      {formatCompactNumber(item.artist.followers)} • pop {item.artist.spotifyPopularity ?? "—"}
                    </div>
                  </div>
                  <IndicatorBadge indicator={item.indicator} />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
