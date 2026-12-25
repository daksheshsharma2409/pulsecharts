export type StatsRange = "today" | "weeks" | "months" | "lifetime";

export interface RangeOption {
  value: StatsRange;
  label: string;
  windowLabel: string;
  notes: string;
}

export const RANGE_OPTIONS: RangeOption[] = [
  {
    value: "today",
    label: "Today",
    windowLabel: "Current day",
    notes: "Only available for accounts with imported streaming history / Plus.",
  },
  {
    value: "weeks",
    label: "4 Weeks",
    windowLabel: "Past 4 weeks",
    notes: "Maps to Spotify's short_term window by default.",
  },
  {
    value: "months",
    label: "6 Months",
    windowLabel: "Past 6 months",
    notes: "Maps to Spotify's medium_term window by default.",
  },
  {
    value: "lifetime",
    label: "Lifetime",
    windowLabel: "All-time",
    notes: "Maps to Spotify's long_term window, or full uploaded history for Plus users.",
  },
];

export type ChartIndicator = "UP" | "DOWN" | "SAME" | "NEW" | string | null;

export interface StatsFmUser {
  id: string;
  customId: string | null;
  displayName: string | null;
  image: string | null;
  isPlus: boolean;
  isPro: boolean;
  timezone: string | null;
  hasImported: boolean;
  profile: {
    bio: string | null;
    pronouns: string | null;
    theme: string | null;
  } | null;
  privacySettings: {
    profile?: boolean;
    topTracks?: boolean;
    topArtists?: boolean;
    topAlbums?: boolean;
    topGenres?: boolean;
    streamStats?: boolean;
  } | null;
}

export interface StreamStats {
  durationMs: number | null;
  count: number | null;
  playedMs: {
    percentiles?: {
      values?: Record<string, number>;
    } | null;
    count?: number | null;
    min?: number | null;
    max?: number | null;
    avg?: number | null;
    sum?: number | null;
  } | null;
  cardinality: {
    tracks?: number | null;
    artists?: number | null;
    albums?: number | null;
  } | null;
}

export interface ArtistSummary {
  id: number;
  name: string;
  image: string | null;
}

export interface AlbumSummary {
  id: number;
  name: string;
  image: string | null;
}

export interface StatsFmArtist {
  id: number;
  name: string;
  image: string | null;
  followers: number | null;
  genres: string[];
  spotifyPopularity: number | null;
  externalIds?: {
    spotify?: string[];
    appleMusic?: string[];
  } | null;
}

export interface StatsFmTrack {
  id: number;
  name: string;
  durationMs: number | null;
  explicit: boolean;
  spotifyPopularity: number | null;
  spotifyPreview: string | null;
  appleMusicPreview: string | null;
  albums: AlbumSummary[];
  artists: ArtistSummary[];
  externalIds?: {
    spotify?: string[];
    appleMusic?: string[];
  } | null;
}

export interface StatsFmAlbum {
  id: number;
  name: string;
  image: string | null;
  label: string | null;
  spotifyPopularity: number | null;
  totalTracks: number | null;
  releaseDate: number | string | null;
  genres: string[];
  type: string | null;
  artists: ArtistSummary[];
  externalIds?: {
    upc?: string | null;
    ean?: string | null;
    spotify?: string[];
    appleMusic?: string[];
  } | null;
}

export interface TopArtistItem {
  position: number;
  streams: number | null;
  playedMs?: number | null;
  indicator: ChartIndicator;
  artist: StatsFmArtist;
}

export interface TopTrackItem {
  position: number;
  streams: number | null;
  playedMs?: number | null;
  indicator: ChartIndicator;
  track: StatsFmTrack;
}

export interface TopAlbumItem {
  position: number;
  streams: number | null;
  playedMs?: number | null;
  indicator: ChartIndicator;
  album: StatsFmAlbum;
}

export interface TopGenreItem {
  position: number;
  streams: number | null;
  indicator: ChartIndicator;
  artistCount: number | null;
  genre: {
    tag: string;
  };
  previewArtists: TopArtistItem[];
}

export interface RecentStreamItem {
  platform: string | null;
  endTime: string | null;
  track: StatsFmTrack;
  durationMs: number | null;
  contextId: string | null;
}

export interface CurrentStreamItem {
  date: string | null;
  isPlaying: boolean;
  progressMs: number | null;
  deviceName: string | null;
  platform: string | null;
  track: StatsFmTrack;
}

export interface DashboardBundle {
  user: StatsFmUser | null;
  stats: StreamStats | null;
  artists: TopArtistItem[];
  tracks: TopTrackItem[];
  albums: TopAlbumItem[];
  genres: TopGenreItem[];
  warnings: string[];
}
