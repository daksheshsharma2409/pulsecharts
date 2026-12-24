export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const SITE_NAME = "PulseCharts";
export const SITE_HANDLE = "@pulsecharts";
export const SITE_LOCALE = "en_US";

export const SITE_TITLE_DEFAULT = "PulseCharts — Personal Spotify & stats.fm Listening Analytics";
export const SITE_TITLE_TEMPLATE = "%s | PulseCharts";

export const SITE_DESCRIPTION =
  "An interactive listening analytics studio visualizing your stats.fm & Spotify top artists, tracks, albums, genres, and stream statistics across custom time ranges.";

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
