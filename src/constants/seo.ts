export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const SITE_NAME = "Nocturne Charts";
export const SITE_HANDLE = "@nocturnecharts";
export const SITE_LOCALE = "en_US";

export const SITE_TITLE_DEFAULT = "Nocturne Charts — Personal Spotify & stats.fm Listening Studio";
export const SITE_TITLE_TEMPLATE = "%s | Nocturne Charts";

export const SITE_DESCRIPTION =
  "An editorial, interactive listening studio visualizing your stats.fm & Spotify top artists, tracks, albums, genres, and stream telemetry across custom time windows.";

export const SITE_KEYWORDS = [
  "Spotify stats",
  "stats.fm visualizer",
  "top artists",
  "top tracks",
  "listening analytics",
  "music telemetry",
];

export const OG_IMAGE_PATH = "/og-image.png";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
