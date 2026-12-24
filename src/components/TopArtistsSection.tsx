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
  forceAll?: boolean;
}

export function TopArtistsSection({ artists, forceAll = false }: TopArtistsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const showAll = forceAll || expanded;
  const podium = artists.slice(0, 3);
  const rest = showAll ? artists.slice(3) : artists.slice(3, 9);

  return (
    <section id="artists" aria-labelledby="artists-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Artists Ranking
          </span>
          <h2 id="artists-heading" className="font-display text-3xl font-bold tracking-tight text-white">
            Top Artists
          </h2>
        </div>

        {!forceAll && artists.length > 9 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[var(--bg-card)] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:border-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Show Top 9 <ChevronUp className="h-4 w-4" />
              </>
            ) : (
              <>
                View All ({artists.length}) <ChevronDown className="h-4 w-4" />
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
        <div className="space-y-5">
          {/* Top 3 Swaying Podium Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {podium.map((item) => (
              <Link
                key={`podium-${item.position}-${item.artist.id}`}
                href={`/artists/${item.artist.id}`}
                data-sway
                className="studio-card studio-card-hover group flex flex-col justify-between gap-5 p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-4xl font-extrabold text-[var(--accent)]">
                    #{item.position}
                  </span>
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <div className="flex items-center gap-4">
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={88}
                    rounded="full"
                    className="transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-xl font-bold text-white group-hover:text-[var(--accent)] transition">
                      {item.artist.name}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-[var(--text-secondary)]">
                      <Users className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                      <span className="font-mono-num">
                        {formatCompactNumber(item.artist.followers)} followers
                      </span>
                    </div>
                    {item.streams != null && (
                      <div className="mt-1 font-mono-num text-sm font-semibold text-[var(--accent)]">
                        {item.streams.toLocaleString()} streams
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.artist.genres ?? []).slice(0, 2).map((genre) => (
                      <span
                        key={genre}
                        className="rounded-full bg-white/[0.08] px-3 py-1 text-xs font-medium capitalize text-[var(--text-secondary)]"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-[var(--text-secondary)] group-hover:text-[var(--accent)]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>

          {/* Remaining Ranked Artists */}
          {rest.length > 0 && (
            <div
              data-stagger-group="artists"
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {rest.map((item) => (
                <Link
                  key={`${item.position}-${item.artist.id}`}
                  href={`/artists/${item.artist.id}`}
                  data-stagger-item
                  className="studio-card studio-card-hover group flex items-center gap-4 p-4"
                >
                  <span className="font-mono-num w-8 shrink-0 text-sm font-bold text-[var(--text-secondary)]">
                    #{item.position}
                  </span>
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={52}
                    rounded="full"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-base font-bold text-white group-hover:text-[var(--accent)]">
                      {item.artist.name}
                    </div>
                    <div className="mt-0.5 font-mono-num text-xs text-[var(--text-secondary)]">
                      {formatCompactNumber(item.artist.followers)} followers • Pop {item.artist.spotifyPopularity ?? "—"}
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
