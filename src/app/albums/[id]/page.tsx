import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Disc3, ExternalLink } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { formatDurationMs, formatReleaseDate } from "@/lib/format";
import { fetchAlbumById, fetchAlbumTracks } from "@/lib/statsfm";
import { buildMetadata, canonicalUrl } from "@/services/seo";
import { albumJsonLd, breadcrumbListJsonLd } from "@/services/seo/structured-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const album = await fetchAlbumById(id);
  if (!album) {
    return buildMetadata({
      path: `/albums/${id}`,
      title: "Album Not Found",
      description: "The requested album could not be loaded from stats.fm.",
    });
  }

  return buildMetadata({
    path: `/albums/${album.id}`,
    title: album.name,
    description: `${album.name} (${formatReleaseDate(album.releaseDate)}) — full tracklist and metadata on Nocturne Charts.`,
    ogImage: album.image ?? undefined,
  });
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [album, tracks] = await Promise.all([
    fetchAlbumById(id),
    fetchAlbumTracks(id),
  ]);

  if (!album) notFound();

  const spotifyId = album.externalIds?.spotify?.[0];
  const url = canonicalUrl(`/albums/${album.id}`);
  const ldAlbum = albumJsonLd(album);
  const ldCrumb = breadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/") },
    { name: album.name, url },
  ]);

  return (
    <main className="relative mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldAlbum) }}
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
            href={`https://open.spotify.com/album/${spotifyId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-black hover:brightness-110 transition"
          >
            Open in Spotify
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--accent-soft)] blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <Artwork
            src={album.image}
            alt={album.name}
            size={180}
            rounded="xl"
            className="shadow-2xl"
          />

          <div className="space-y-3 min-w-0 flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              {album.type ?? "Album"} Dossier
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {album.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
              {album.artists.map((artist, i) => (
                <span key={artist.id}>
                  <Link
                    href={`/artists/${artist.id}`}
                    className="font-semibold text-white hover:text-[var(--accent)]"
                  >
                    {artist.name}
                  </Link>
                  {i < album.artists.length - 1 ? ", " : ""}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                {formatReleaseDate(album.releaseDate)}
              </span>
              {album.totalTracks != null && (
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <Disc3 className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  {album.totalTracks} tracks
                </span>
              )}
              {album.label && <span>{album.label}</span>}
              {album.spotifyPopularity != null && (
                <span className="font-mono-num rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5">
                  Pop {album.spotifyPopularity}/100
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="album-tracks-heading" className="space-y-4">
        <h2 id="album-tracks-heading" className="font-display text-2xl font-bold">
          Tracklist
        </h2>

        {tracks.length === 0 ? (
          <p className="glass-panel rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
            No tracks returned for this album.
          </p>
        ) : (
          <div className="glass-panel divide-y divide-white/10 overflow-hidden rounded-3xl">
            {tracks.map((track, idx) => (
              <Link
                key={`${track.id}-${idx}`}
                href={`/tracks/${track.id}`}
                className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/5"
              >
                <span className="font-mono-num w-6 text-right text-xs text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-white">
                    {track.name}
                  </div>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
                    {track.artists.map((a) => a.name).join(", ")}
                  </div>
                </div>
                <span className="font-mono-num text-xs text-[var(--text-muted)]">
                  {formatDurationMs(track.durationMs)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
