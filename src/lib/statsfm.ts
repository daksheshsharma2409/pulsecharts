import type {
  CurrentStreamItem,
  DashboardBundle,
  RecentStreamItem,
  StatsFmAlbum,
  StatsFmArtist,
  StatsFmTrack,
  StatsFmUser,
  StatsRange,
  StreamStats,
  TopAlbumItem,
  TopArtistItem,
  TopGenreItem,
  TopTrackItem,
} from "@/types/statsfm";

const BASE_URL = "https://api-v2.stats.fm/api/v1";

export class StatsFmApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "StatsFmApiError";
    this.status = status;
  }
}

async function fetchJson<T>(
  path: string,
  signal?: AbortSignal,
  nextRevalidate?: number,
): Promise<T | null> {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    signal,
    headers: { Accept: "application/json" },
    ...(nextRevalidate !== undefined
      ? { next: { revalidate: nextRevalidate } }
      : { cache: "no-store" }),
  });

  if (res.status === 404 || res.status === 204) {
    return null;
  }
  if (!res.ok) {
    throw new StatsFmApiError(`stats.fm returned ${res.status} for ${path}`, res.status);
  }
  const text = await res.text();
  if (!text) return null;
  return JSON.parse(text) as T;
}

function cleanUserId(userId: string): string {
  return encodeURIComponent(userId.trim());
}

export async function fetchUserProfile(
  userId: string,
  signal?: AbortSignal,
): Promise<StatsFmUser | null> {
  if (!userId.trim()) return null;
  const data = await fetchJson<{ item?: StatsFmUser | null }>(
    `/users/${cleanUserId(userId)}`,
    signal,
  );
  return data?.item ?? null;
}

export async function fetchStreamStats(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<StreamStats | null> {
  if (!userId.trim()) return null;
  const data = await fetchJson<{ items?: StreamStats | null }>(
    `/users/${cleanUserId(userId)}/streams/stats?range=${encodeURIComponent(range)}`,
    signal,
  );
  return data?.items ?? null;
}

export async function fetchTopArtists(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<TopArtistItem[]> {
  if (!userId.trim()) return [];
  const data = await fetchJson<{ items?: TopArtistItem[] | null }>(
    `/users/${cleanUserId(userId)}/top/artists?range=${encodeURIComponent(range)}`,
    signal,
  );
  return Array.isArray(data?.items) ? data.items.filter((i) => Boolean(i?.artist)) : [];
}

export async function fetchTopTracks(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<TopTrackItem[]> {
  if (!userId.trim()) return [];
  const data = await fetchJson<{ items?: TopTrackItem[] | null }>(
    `/users/${cleanUserId(userId)}/top/tracks?range=${encodeURIComponent(range)}`,
    signal,
  );
  return Array.isArray(data?.items) ? data.items.filter((i) => Boolean(i?.track)) : [];
}

export async function fetchTopAlbums(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<TopAlbumItem[]> {
  if (!userId.trim()) return [];
  const data = await fetchJson<{ items?: TopAlbumItem[] | null }>(
    `/users/${cleanUserId(userId)}/top/albums?range=${encodeURIComponent(range)}`,
    signal,
  );
  return Array.isArray(data?.items) ? data.items.filter((i) => Boolean(i?.album)) : [];
}

export async function fetchTopGenres(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<TopGenreItem[]> {
  if (!userId.trim()) return [];
  const data = await fetchJson<{ items?: TopGenreItem[] | null }>(
    `/users/${cleanUserId(userId)}/top/genres?range=${encodeURIComponent(range)}`,
    signal,
  );
  return Array.isArray(data?.items) ? data.items.filter((i) => Boolean(i?.genre?.tag)) : [];
}

export async function fetchRecentStreams(
  userId: string,
  signal?: AbortSignal,
): Promise<RecentStreamItem[]> {
  if (!userId.trim()) return [];
  const data = await fetchJson<{ items?: RecentStreamItem[] | null }>(
    `/users/${cleanUserId(userId)}/streams/recent`,
    signal,
  );
  return Array.isArray(data?.items) ? data.items.filter((i) => Boolean(i?.track)) : [];
}

export async function fetchCurrentStream(
  userId: string,
  signal?: AbortSignal,
): Promise<CurrentStreamItem | null> {
  if (!userId.trim()) return null;
  const data = await fetchJson<{ item?: CurrentStreamItem | null }>(
    `/users/${cleanUserId(userId)}/streams/current`,
    signal,
  );
  return data?.item?.track ? data.item : null;
}

export async function fetchDashboardBundle(
  userId: string,
  range: StatsRange,
  signal?: AbortSignal,
): Promise<DashboardBundle> {
  const warnings: string[] = [];

  const [userRes, statsRes, artistsRes, tracksRes, albumsRes, genresRes] =
    await Promise.allSettled([
      fetchUserProfile(userId, signal),
      fetchStreamStats(userId, range, signal),
      fetchTopArtists(userId, range, signal),
      fetchTopTracks(userId, range, signal),
      fetchTopAlbums(userId, range, signal),
      fetchTopGenres(userId, range, signal),
    ]);

  const pick = <T,>(
    result: PromiseSettledResult<T>,
    fallback: T,
    label: string,
  ): T => {
    if (result.status === "fulfilled") return result.value;
    if (result.reason instanceof Error && result.reason.name === "AbortError") {
      throw result.reason;
    }
    warnings.push(`${label} could not be loaded (${result.reason?.message ?? "unavailable"}).`);
    return fallback;
  };

  return {
    user: pick(userRes, null, "User profile"),
    stats: pick(statsRes, null, "Stream stats"),
    artists: pick(artistsRes, [], "Top artists"),
    tracks: pick(tracksRes, [], "Top tracks"),
    albums: pick(albumsRes, [], "Top albums"),
    genres: pick(genresRes, [], "Top genres"),
    warnings,
  };
}

function dedupeById<T extends { id: number }>(items: T[] | null | undefined): T[] {
  if (!Array.isArray(items)) return [];
  const seen = new Set<number>();
  const out: T[] = [];
  for (const item of items) {
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

export async function fetchArtistById(id: string): Promise<StatsFmArtist | null> {
  if (!/^\d+$/.test(id)) return null;
  const data = await fetchJson<{ item?: StatsFmArtist | null }>(
    `/artists/${id}`,
    undefined,
    3600,
  );
  return data?.item ?? null;
}

export async function fetchArtistTracks(id: string): Promise<StatsFmTrack[]> {
  if (!/^\d+$/.test(id)) return [];
  const data = await fetchJson<{ items?: StatsFmTrack[] | null }>(
    `/artists/${id}/tracks`,
    undefined,
    3600,
  );
  return dedupeById(data?.items);
}

export async function fetchArtistAlbums(id: string): Promise<StatsFmAlbum[]> {
  if (!/^\d+$/.test(id)) return [];
  const data = await fetchJson<{ items?: StatsFmAlbum[] | null }>(
    `/artists/${id}/albums`,
    undefined,
    3600,
  );
  return dedupeById(data?.items);
}

export async function fetchTrackById(id: string): Promise<StatsFmTrack | null> {
  if (!/^\d+$/.test(id)) return null;
  const data = await fetchJson<{ item?: StatsFmTrack | null }>(
    `/tracks/${id}`,
    undefined,
    3600,
  );
  return data?.item ?? null;
}

export async function fetchAlbumById(id: string): Promise<StatsFmAlbum | null> {
  if (!/^\d+$/.test(id)) return null;
  const data = await fetchJson<{ item?: StatsFmAlbum | null }>(
    `/albums/${id}`,
    undefined,
    3600,
  );
  return data?.item ?? null;
}

export async function fetchAlbumTracks(id: string): Promise<StatsFmTrack[]> {
  if (!/^\d+$/.test(id)) return [];
  const data = await fetchJson<{ items?: StatsFmTrack[] | null }>(
    `/albums/${id}/tracks`,
    undefined,
    3600,
  );
  return dedupeById(data?.items);
}
