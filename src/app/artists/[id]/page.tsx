import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Disc3, ExternalLink, Music2, Users } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import { formatCompactNumber, formatDurationMs, formatReleaseDate } from "@/lib/format";
import { fetchArtistAlbums, fetchArtistById, fetchArtistTracks } from "@/lib/statsfm";
import { buildMetadata, canonicalUrl } from "@/services/seo";
import { artistJsonLd, breadcrumbListJsonLd } from "@/services/seo/structured-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const artist = await fetchArtistById(id);
  if (!artist) {
    return buildMetadata({
      path: `/artists/${id}`,
      title: "Artist Not Found",
      description: "The requested artist profile could not be loaded from stats.fm.",
    });
  }

  return buildMetadata({
    path: `/artists/${artist.id}`,
    title: artist.name,
    description: `${artist.name} — ${formatCompactNumber(artist.followers)} followers, genres, top tracks, and discography on Nocturne Charts.`,
    ogImage: artist.image ?? undefined,
  });
}

export default async function ArtistDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [artist, tracks, albums] = await Promise.all([
    fetchArtistById(id),
    fetchArtistTracks(id),
    fetchArtistAlbums(id),
  ]);

  if (!artist) notFound();

  const spotifyId = artist.externalIds?.spotify?.[0];
  const url = canonicalUrl(`/artists/${artist.id}`);
  const ldArtist = artistJsonLd(artist);
  const ldCrumb = breadcrumbListJsonLd([
    { name: "Home", url: canonicalUrl("/") },
    { name: artist.name, url },
  ]);

  return (
    <main className="relative mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ldArtist) }}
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
            href={`https://open.spotify.com/artist/${spotifyId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-bold text-black hover:brightness-110 transition"
          >
            Open in Spotify
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Hero Header */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[var(--accent-soft)] blur-3xl" />

        <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-center">
          <Artwork
            src={artist.image}
            alt={artist.name}
            size={156}
            rounded="full"
            className="shadow-2xl"
          />

          <div className="space-y-3 min-w-0 flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Artist Dossier
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              {artist.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5 font-mono-num">
                <Users className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                {formatCompactNumber(artist.followers)} followers
              </span>
              {artist.spotifyPopularity != null && (
                <span className="font-mono-num rounded-full border border-white/10 bg-black/40 px-3 py-1 text-xs">
                  Popularity {artist.spotifyPopularity}/100
                </span>
              )}
            </div>

            {artist.genres && artist.genres.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {artist.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs capitalize text-[var(--text-secondary)]"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Top Tracks by Artist */}
      <section aria-labelledby="artist-tracks-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Music2 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 id="artist-tracks-heading" className="font-display text-2xl font-bold">
            Popular Tracks
          </h2>
        </div>

        {tracks.length === 0 ? (
          <p className="glass-panel rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
            No catalog tracks returned for this artist.
          </p>
        ) : (
          <div className="glass-panel divide-y divide-white/10 overflow-hidden rounded-3xl">
            {tracks.slice(0, 15).map((track, idx) => (
              <Link
                key={`${track.id}-${idx}`}
                href={`/tracks/${track.id}`}
                className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-white/5"
              >
                <span className="font-mono-num w-6 text-right text-xs text-[var(--text-muted)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <Artwork
                  src={track.albums?.[0]?.image}
                  alt={track.name}
                  size={44}
                  rounded="md"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-white">
                    {track.name}
                  </div>
                  <div className="truncate text-xs text-[var(--text-secondary)]">
                    {track.albums?.[0]?.name ?? "Single"}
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

      {/* Albums */}
      <section aria-labelledby="artist-albums-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Disc3 className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          <h2 id="artist-albums-heading" className="font-display text-2xl font-bold">
            Discography Highlights
          </h2>
        </div>

        {albums.length === 0 ? (
          <p className="glass-panel rounded-2xl p-6 text-sm text-[var(--text-secondary)]">
            No albums returned for this artist.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {albums.slice(0, 15).map((album, idx) => (
              <Link
                key={`${album.id}-${idx}`}
                href={`/albums/${album.id}`}
                className="glass-panel glass-panel-hover flex flex-col gap-2.5 rounded-2xl p-3"
              >
                <Artwork
                  src={album.image}
                  alt={album.name}
                  size={180}
                  rounded="lg"
                  className="w-full h-36"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">
                    {album.name}
                  </div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                    {formatReleaseDate(album.releaseDate)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
