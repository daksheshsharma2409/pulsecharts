"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import type { TopGenreItem } from "@/types/statsfm";

interface TopGenresSectionProps {
  genres: TopGenreItem[];
  forceAll?: boolean;
}

export function TopGenresSection({ genres, forceAll = false }: TopGenresSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const showAll = forceAll || expanded;
  const visible = showAll ? genres : genres.slice(0, 9);
  const maxArtistCount = Math.max(
    1,
    ...visible.map((g) => g.artistCount ?? g.previewArtists?.length ?? 1),
  );

  return (
    <section id="genres" aria-labelledby="genres-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Sonic Breakdown
          </span>
          <h2 id="genres-heading" className="font-display text-3xl font-bold tracking-tight text-white">
            Top Genres
          </h2>
        </div>

        {!forceAll && genres.length > 9 && (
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
                View All ({genres.length}) <ChevronDown className="h-4 w-4" />
              </>
            )}
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <SectionEmptyCard
          title="No genre breakdown available"
          message="Genre distribution is empty or restricted for this time window."
        />
      ) : (
        <div
          data-stagger-group="genres"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((item) => {
            const count = item.artistCount ?? item.previewArtists?.length ?? 0;
            const widthPct = Math.max(12, Math.round((count / maxArtistCount) * 100));

            return (
              <div
                key={`${item.position}-${item.genre.tag}`}
                data-stagger-item
                className="studio-card flex flex-col gap-3.5 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-num text-sm font-bold text-[var(--accent)]">
                      #{item.position}
                    </span>
                    <span className="truncate text-lg font-bold capitalize text-white">
                      {item.genre.tag}
                    </span>
                  </div>
                  <IndicatorBadge indicator={item.indicator} />
                </div>

                <div className="flex items-center justify-between text-xs sm:text-sm text-[var(--text-secondary)]">
                  <span>Artist footprint</span>
                  <span className="font-mono-num font-semibold text-white">{count} artists</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-secondary)] transition-all duration-700"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                {item.previewArtists && item.previewArtists.length > 0 && (
                  <div className="flex items-center gap-2.5 pt-1">
                    <div className="flex -space-x-2">
                      {item.previewArtists.slice(0, 4).map((pa) => (
                        <Link
                          key={pa.artist.id}
                          href={`/artists/${pa.artist.id}`}
                          title={pa.artist.name}
                          className="transition-transform hover:z-10 hover:scale-110"
                        >
                          <Artwork
                            src={pa.artist.image}
                            alt={pa.artist.name}
                            size={30}
                            rounded="full"
                            className="ring-2 ring-[var(--bg-card)]"
                          />
                        </Link>
                      ))}
                    </div>
                    <span className="truncate text-xs text-[var(--text-secondary)]">
                      {item.previewArtists
                        .slice(0, 3)
                        .map((pa) => pa.artist.name)
                        .join(", ")}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
