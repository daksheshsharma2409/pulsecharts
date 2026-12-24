import type { StatsRange } from "@/types/statsfm";

export interface AppSettings {
  userId: string;
  defaultRange: StatsRange;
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
  enable3D: true,
  enableMotion: true,
  showExplicitBadges: true,
};

let cachedRawKey: string | null = null;
let cachedSnapshot: AppSettings = DEFAULT_SETTINGS;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.USER_ID || e.key === STORAGE_KEYS.SETTINGS || e.key === null) {
      cachedRawKey = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getServerSettingsSnapshot(): AppSettings {
  return DEFAULT_SETTINGS;
}

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const rawUserId = window.localStorage.getItem(STORAGE_KEYS.USER_ID) ?? "";
    const rawSettings = window.localStorage.getItem(STORAGE_KEYS.SETTINGS) ?? "";
    const combinedKey = `${rawUserId}::${rawSettings}`;
    if (cachedRawKey === combinedKey) {
      return cachedSnapshot;
    }
    const parsed = rawSettings ? (JSON.parse(rawSettings) as Partial<AppSettings>) : {};
    cachedRawKey = combinedKey;
    cachedSnapshot = {
      userId: (parsed.userId ?? rawUserId).trim(),
      defaultRange: parsed.defaultRange ?? DEFAULT_SETTINGS.defaultRange,
      enable3D: parsed.enable3D ?? DEFAULT_SETTINGS.enable3D,
      enableMotion: parsed.enableMotion ?? DEFAULT_SETTINGS.enableMotion,
      showExplicitBadges: parsed.showExplicitBadges ?? DEFAULT_SETTINGS.showExplicitBadges,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(next: AppSettings): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned: AppSettings = {
      ...next,
      userId: next.userId.trim(),
    };
    window.localStorage.setItem(STORAGE_KEYS.USER_ID, cleaned.userId);
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(cleaned));
    cachedRawKey = null;
    notifyListeners();
  } catch {
    // Storage quota or privacy mode; ignore gracefully
  }
}

export function clearStoredSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.USER_ID);
    window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    cachedRawKey = null;
    notifyListeners();
  } catch {
    // Ignore storage errors
  }
}

export function parseStatsFmUserInput(raw: string): string {
  const trimmed = raw.trim();
  const urlMatch = trimmed.match(/stats\.fm\/(?:user\/)?([a-zA-Z0-9._-]+)/i);
  if (urlMatch?.[1]) return urlMatch[1];
  return trimmed.replace(/^@/, "");
}
