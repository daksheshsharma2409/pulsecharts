import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/constants/seo";
import { canonicalUrl, structuredData } from "@/services/seo";
import type { JsonLd } from "@/types/seo";
import type { StatsFmAlbum, StatsFmArtist, StatsFmTrack } from "@/types/statsfm";

export function websiteJsonLd(): JsonLd {
  return structuredData("WebSite", {
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
  });
}

export function breadcrumbListJsonLd(
  items: Array<{ name: string; url: string }>,
): JsonLd {
  return structuredData("BreadcrumbList", {
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  });
}

export function artistJsonLd(artist: StatsFmArtist): JsonLd {
  const url = canonicalUrl(`/artists/${artist.id}`);
  return structuredData("MusicGroup", {
    "@id": url,
    name: artist.name,
    url,
    image: artist.image ?? undefined,
    genre: artist.genres,
  });
}

export function trackJsonLd(track: StatsFmTrack): JsonLd {
  const url = canonicalUrl(`/tracks/${track.id}`);
  return structuredData("MusicRecording", {
    "@id": url,
    name: track.name,
    url,
    byArtist: track.artists.map((a) => ({
      "@type": "MusicGroup",
      name: a.name,
      url: canonicalUrl(`/artists/${a.id}`),
    })),
    inAlbum: track.albums[0]
      ? {
          "@type": "MusicAlbum",
          name: track.albums[0].name,
          url: canonicalUrl(`/albums/${track.albums[0].id}`),
        }
      : undefined,
  });
}

export function albumJsonLd(album: StatsFmAlbum): JsonLd {
  const url = canonicalUrl(`/albums/${album.id}`);
  return structuredData("MusicAlbum", {
    "@id": url,
    name: album.name,
    url,
    image: album.image ?? undefined,
    numTracks: album.totalTracks ?? undefined,
    byArtist: album.artists.map((a) => ({
      "@type": "MusicGroup",
      name: a.name,
      url: canonicalUrl(`/artists/${a.id}`),
    })),
  });
}
