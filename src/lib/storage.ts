import type { StatsRange } from "@/types/statsfm";

export type AccentTheme = "emerald" | "amber" | "cyan";

export interface AppSettings {
  userId: string;
  defaultRange: StatsRange;
  accentTheme: AccentTheme;
  enable3D: boolean;
  enableMotion: boolean;
  showExplicitBadges: boolean;
}

export const STORAGE_KEYS = {
  USER_ID: "statsfm_user_id",
  SETTINGS: "spotify_charts_settings_v1",
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  userId: "",
  defaultRange: "weeks",
  accentTheme: "emerald",
  enable3D: true,
  enableMotion: true,
  showExplicitBadges: true,
};

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const rawUserId = window.localStorage.getItem(STORAGE_KEYS.USER_ID) ?? "";
    const rawSettings = window.localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const parsed = rawSettings ? (JSON.parse(rawSettings) as Partial<AppSettings>) : {};
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      userId: (parsed.userId ?? rawUserId).trim(),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(next: AppSettings): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned = { ...next, userId: next.userId.trim() };
    window.localStorage.setItem(STORAGE_KEYS.USER_ID, cleaned.userId);
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(cleaned));
  } catch {
    // Storage quota or privacy mode; ignore gracefully
  }
}

export function clearStoredSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.USER_ID);
    window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
  } catch {
    // Ignore storage errors
  }
}

export function parseStatsFmUserInput(raw: string): string {
  const trimmed = raw.trim();
  // Support pasting full stats.fm profile URLs like https://stats.fm/user/<id>
  const urlMatch = trimmed.match(/stats\.fm\/(?:user\/)?([a-zA-Z0-9._-]+)/i);
  if (urlMatch?.[1]) return urlMatch[1];
  return trimmed.replace(/^@/, "");
}
