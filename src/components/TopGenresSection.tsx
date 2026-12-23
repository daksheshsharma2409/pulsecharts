"use client";

import Link from "next/link";
import { Radio } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { IndicatorBadge, SectionEmptyCard } from "@/components/StateCards";
import type { TopGenreItem } from "@/types/statsfm";

interface TopGenresSectionProps {
  genres: TopGenreItem[];
}

export function TopGenresSection({ genres }: TopGenresSectionProps) {
  const topGenres = genres.slice(0, 12);
  const maxArtistCount = Math.max(
    1,
    ...topGenres.map((g) => g.artistCount ?? g.previewArtists?.length ?? 1),
  );

  return (
    <section id="genres" aria-labelledby="genres-heading" className="space-y-4">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
          Sonic Spectrum
        </span>
        <h2 id="genres-heading" className="font-display text-2xl font-bold tracking-tight">
          Top Genres
        </h2>
      </div>

      {topGenres.length === 0 ? (
        <SectionEmptyCard
          title="No genre breakdown available"
          message="Genre distribution is empty or restricted for this time window."
        />
      ) : (
        <div
          data-stagger-group="genres"
          className="grid grid-cols-1 gap-3 md:grid-cols-2"
        >
          {topGenres.map((item) => {
            const count = item.artistCount ?? item.previewArtists?.length ?? 0;
            const widthPct = Math.max(14, Math.round((count / maxArtistCount) * 100));

            return (
              <div
                key={`${item.position}-${item.genre.tag}`}
                data-stagger-item
                className="glass-panel flex flex-col gap-3 rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-num text-xs font-bold text-[var(--text-muted)]">
                      #{item.position}
                    </span>
                    <Radio className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    <span className="truncate text-sm font-bold capitalize text-white">
                      {item.genre.tag}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-num text-xs text-[var(--text-secondary)]">
                      {count} artists
                    </span>
                    <IndicatorBadge indicator={item.indicator} />
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--gold)] transition-all duration-700"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>

                {item.previewArtists && item.previewArtists.length > 0 && (
                  <div className="flex items-center gap-2 pt-1">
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
                            size={28}
                            rounded="full"
                            className="ring-2 ring-[#07090d]"
                          />
                        </Link>
                      ))}
                    </div>
                    <span className="truncate text-[11px] text-[var(--text-muted)]">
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
