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
    <section id="artists" aria-labelledby="artists-heading" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/15 pb-4">
        <div>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            01 / Artist Podium
          </span>
          <h2 id="artists-heading" className="font-editorial text-4xl sm:text-5xl tracking-tight text-white">
            Heavy Rotation <span className="italic text-[var(--text-secondary)]">Voices</span>
          </h2>
        </div>

        {artists.length > 11 && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-black/50 px-4 py-2 font-mono-num text-xs font-medium text-white hover:border-[var(--accent)] hover:text-[var(--accent)] transition cursor-pointer"
          >
            {expanded ? (
              <>
                Collapse <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Show All {artists.length} <ChevronDown className="h-3.5 w-3.5" />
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
        <div className="space-y-6">
          {/* Top 3 Swaying Podium */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {podium.map((item) => (
              <Link
                key={`podium-${item.position}-${item.artist.id}`}
                href={`/artists/${item.artist.id}`}
                data-sway
                className="press-panel press-panel-hover group relative flex flex-col justify-between gap-5 p-6"
              >
                <div className="flex items-start justify-between">
                  <span className="font-editorial text-6xl leading-none text-[var(--accent)]">
                    {String(item.position).padStart(2, "0")}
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
                    <div className="mt-1 flex items-center gap-1.5 font-mono-num text-xs text-[var(--text-secondary)]">
                      <Users className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      {formatCompactNumber(item.artist.followers)} followers
                    </div>
                    {item.streams != null && (
                      <div className="mt-1 font-mono-num text-xs text-[var(--accent)]">
                        {item.streams.toLocaleString()} streams
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(item.artist.genres ?? []).slice(0, 2).map((genre) => (
                      <span
                        key={genre}
                        className="border border-white/10 bg-white/5 px-2 py-0.5 font-mono-num text-[10px] uppercase tracking-wider text-[var(--text-secondary)]"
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

          {/* Remaining Ranked Artists Contact Sheet */}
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
                  className="press-panel press-panel-hover group flex items-center gap-3.5 p-3.5"
                >
                  <span className="font-mono-num w-6 shrink-0 text-xs font-semibold text-[var(--text-muted)]">
                    {String(item.position).padStart(2, "0")}
                  </span>
                  <Artwork
                    src={item.artist.image}
                    alt={item.artist.name}
                    size={48}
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
