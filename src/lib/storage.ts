import type { DashboardBundle, StatsRange } from "@/types/statsfm";

export interface AppSettings {
  userId: string;
  defaultRange: StatsRange;
}

export interface CachedDashboardEntry {
  fetchedAt: number;
  bundle: DashboardBundle;
}

export const CACHE_TTL_MS = 30 * 60 * 1000;

export const STORAGE_KEYS = {
  USER_ID: "statsfm_user_id",
  SETTINGS: "spotify_charts_settings_v1",
  CACHE_PREFIX: "pulsecharts_cache_v1:",
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  userId: "",
  defaultRange: "weeks",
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
      userId: next.userId.trim(),
      defaultRange: next.defaultRange,
    };
    window.localStorage.setItem(STORAGE_KEYS.USER_ID, cleaned.userId);
    window.localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(cleaned));
    cachedRawKey = null;
    notifyListeners();
  } catch {
    // Storage quota or privacy mode; ignore gracefully
  }
}

function cacheKey(userId: string, range: StatsRange): string {
  return `${STORAGE_KEYS.CACHE_PREFIX}${userId.trim()}:${range}`;
}

export function readCachedDashboard(
  userId: string,
  range: StatsRange,
): (CachedDashboardEntry & { isFresh: boolean }) | null {
  if (typeof window === "undefined" || !userId.trim()) return null;
  try {
    const raw = window.localStorage.getItem(cacheKey(userId, range));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedDashboardEntry>;
    if (typeof parsed.fetchedAt !== "number" || !parsed.bundle) return null;
    return {
      fetchedAt: parsed.fetchedAt,
      bundle: parsed.bundle,
      isFresh: Date.now() - parsed.fetchedAt < CACHE_TTL_MS,
    };
  } catch {
    return null;
  }
}

export function writeCachedDashboard(
  userId: string,
  range: StatsRange,
  bundle: DashboardBundle,
): number {
  const fetchedAt = Date.now();
  if (typeof window === "undefined" || !userId.trim()) return fetchedAt;
  const key = cacheKey(userId, range);
  const payload = JSON.stringify({ fetchedAt, bundle });
  try {
    window.localStorage.setItem(key, payload);
  } catch {
    // Evict existing cache entries if storage quota is tight, then retry once
    clearDashboardCache();
    try {
      window.localStorage.setItem(key, payload);
    } catch {
      // Ignore if still exceeding quota
    }
  }
  return fetchedAt;
}

export function clearDashboardCache(): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(STORAGE_KEYS.CACHE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.USER_ID);
    window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    clearDashboardCache();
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
