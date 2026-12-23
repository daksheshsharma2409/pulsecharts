import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, Disc3, ExternalLink, Sparkles } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { InlinePreviewPlayer } from "@/components/InlinePreviewPlayer";
import { formatDurationMs } from "@/lib/format";
import { fetchTrackById } from "@/lib/statsfm";
import { buildMetadata, canonicalUrl } from "@/services/seo";
import { breadcrumbListJsonLd, trackJsonLd } from "@/services/seo/structured-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const track = await fetchTrackById(id);
  if (!track) {
    return buildMetadata({
      path: `/tracks/${id}`,
      title: "Track Not Found",
      description: "The requested track could not be loaded from stats.fm.",
    });
  }

  const artistNames = track.artists.map((a) => a.name).join(", ");
  return buildMetadata({
    path: `/tracks/${track.id}`,
    title: `${track.name} — ${artistNames}`,
    description: `Track details, duration (${formatDurationMs(track.durationMs)}), artists, and audio preview for ${track.name}.`,
    ogImage: track.albums?.[0]?.image ?? undefined,
  });
}

export default async function TrackDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const track = await fetchTrackById(id);

  if (!track) notFound();

  const album = track.albums?.[0] ?? null;
  const previewUrl = track.spotifyPreview ?? track.appleMusicPreview ?? null;
  const spotifyId = track.externalIds?.spotify?.[0];
  const url = canonicalUrl(`/tracks/${track.id}`);
  const ldTrack = trackJsonLd(track);
  const ldCrumb = breadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/") },
    { name: track.name, url },
  ]);

  return (
    <main className="relative mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldTrack) }}
        suppressHydrationWarning
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldCrumb) }}
        suppressHydrationWarning
      />

      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Charts
        </Link>

        {spotifyId && (
          <a
            href={`https://open.spotify.com/track/${spotifyId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 transition"
          >
            Open in Spotify
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10 space-y-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--accent-soft)] blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <Artwork
            src={album?.image ?? track.artists?.[0]?.image}
            alt={track.name}
            size={180}
            rounded="xl"
            className="shadow-2xl"
          />

          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Track Dossier
              </span>
              {track.explicit && (
                <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  EXPLICIT
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {track.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5 font-mono-num">
                <Clock3 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {formatDurationMs(track.durationMs)}
              </span>
              {track.spotifyPopularity != null && track.spotifyPopularity > 0 && (
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <Sparkles className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
                  Popularity {track.spotifyPopularity}/100
                </span>
              )}
            </div>

            <div className="pt-2">
              <InlinePreviewPlayer previewUrl={previewUrl} title={track.name} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Featured Artists
            </h2>
            <div className="space-y-2">
              {track.artists.map((artist) => (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.id}`}
                  className="glass-panel-hover flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Artwork
                      src={artist.image}
                      alt={artist.name}
                      size={40}
                      rounded="full"
                    />
                    <span className="truncate text-sm font-semibold text-white">
                      {artist.name}
                    </span>
                  </div>
                  <span className="font-mono-num text-xs text-[var(--accent)]">
                    View →
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Appears On
            </h2>
            {track.albums.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No album metadata returned.</p>
            ) : (
              <div className="space-y-2">
                {track.albums.map((alb) => (
                  <Link
                    key={alb.id}
                    href={`/albums/${alb.id}`}
                    className="glass-panel-hover flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/40 p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Artwork src={alb.image} alt={alb.name} size={40} rounded="md" />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {alb.name}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                          <Disc3 className="h-3 w-3" aria-hidden="true" /> Album
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-num text-xs text-[var(--accent)]">
                      Tracks →
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
