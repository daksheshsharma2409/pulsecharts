import type {
  CurrentStreamItem,
  DashboardBundle,
  RecentStreamItem,
  StatsRange,
} from "@/types/statsfm";

export type SectionKey = "artists" | "tracks" | "albums" | "genres" | "recent";

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  "recent",
  "artists",
  "tracks",
  "albums",
  "genres",
];

export interface AppSettings {
  userId: string;
  defaultRange: StatsRange;
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
}

export interface CachedDashboardEntry {
  fetchedAt: number;
  bundle: DashboardBundle;
}

export interface CachedRecentEntry {
  fetchedAt: number;
  items: RecentStreamItem[];
}

export interface CachedCurrentEntry {
  fetchedAt: number;
  item: CurrentStreamItem | null;
}

export const CACHE_TTL_MS = 30 * 60 * 1000;
export const RECENT_TTL_MS = 3 * 60 * 1000;
export const CURRENT_COOLDOWN_MS = 15 * 1000;

export const STORAGE_KEYS = {
  USER_ID: "statsfm_user_id",
  SETTINGS: "spotify_charts_settings_v1",
  AUDIO_MUTED: "pulsecharts_audio_muted_v1",
  CACHE_PREFIX: "pulsecharts_cache_v1:",
  RECENT_PREFIX: "pulsecharts_recent_v1:",
  CURRENT_PREFIX: "pulsecharts_current_v1:",
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  userId: "",
  defaultRange: "weeks",
  sectionOrder: DEFAULT_SECTION_ORDER,
  hiddenSections: [],
};

let cachedRawKey: string | null = null;
let cachedSnapshot: AppSettings = DEFAULT_SETTINGS;
const listeners = new Set<() => void>();

function normalizeSectionOrder(order: unknown): SectionKey[] {
  if (!Array.isArray(order)) return DEFAULT_SECTION_ORDER;
  const valid = order.filter((k): k is SectionKey =>
    DEFAULT_SECTION_ORDER.includes(k as SectionKey),
  );
  const unique = Array.from(new Set(valid));
  for (const key of DEFAULT_SECTION_ORDER) {
    if (!unique.includes(key)) unique.push(key);
  }
  return unique;
}

function normalizeHiddenSections(hidden: unknown): SectionKey[] {
  if (!Array.isArray(hidden)) return [];
  return Array.from(
    new Set(
      hidden.filter((k): k is SectionKey =>
        DEFAULT_SECTION_ORDER.includes(k as SectionKey),
      ),
    ),
  );
}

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
      sectionOrder: normalizeSectionOrder(parsed.sectionOrder),
      hiddenSections: normalizeHiddenSections(parsed.hiddenSections),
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
      sectionOrder: normalizeSectionOrder(next.sectionOrder),
      hiddenSections: normalizeHiddenSections(next.hiddenSections),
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
    clearDashboardCache();
    try {
      window.localStorage.setItem(key, payload);
    } catch {
      // Ignore if still exceeding quota
    }
  }
  return fetchedAt;
}

function recentKey(userId: string): string {
  return `${STORAGE_KEYS.RECENT_PREFIX}${userId.trim()}`;
}

export function readCachedRecentStreams(
  userId: string,
): (CachedRecentEntry & { isFresh: boolean }) | null {
  if (typeof window === "undefined" || !userId.trim()) return null;
  try {
    const raw = window.localStorage.getItem(recentKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedRecentEntry>;
    if (typeof parsed.fetchedAt !== "number" || !Array.isArray(parsed.items)) return null;
    return {
      fetchedAt: parsed.fetchedAt,
      items: parsed.items,
      isFresh: Date.now() - parsed.fetchedAt < RECENT_TTL_MS,
    };
  } catch {
    return null;
  }
}

export function writeCachedRecentStreams(
  userId: string,
  items: RecentStreamItem[],
): number {
  const fetchedAt = Date.now();
  if (typeof window === "undefined" || !userId.trim()) return fetchedAt;
  try {
    window.localStorage.setItem(recentKey(userId), JSON.stringify({ fetchedAt, items }));
  } catch {
    // Ignore storage quota errors for recent cache
  }
  return fetchedAt;
}

function currentKey(userId: string): string {
  return `${STORAGE_KEYS.CURRENT_PREFIX}${userId.trim()}`;
}

export function readCachedCurrentStream(
  userId: string,
): (CachedCurrentEntry & { isFresh: boolean }) | null {
  if (typeof window === "undefined" || !userId.trim()) return null;
  try {
    const raw = window.localStorage.getItem(currentKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedCurrentEntry>;
    if (typeof parsed.fetchedAt !== "number" || !("item" in parsed)) return null;
    return {
      fetchedAt: parsed.fetchedAt,
      item: parsed.item ?? null,
      isFresh: Date.now() - parsed.fetchedAt < CURRENT_COOLDOWN_MS,
    };
  } catch {
    return null;
  }
}

export function writeCachedCurrentStream(
  userId: string,
  item: CurrentStreamItem | null,
): number {
  const fetchedAt = Date.now();
  if (typeof window === "undefined" || !userId.trim()) return fetchedAt;
  try {
    window.localStorage.setItem(currentKey(userId), JSON.stringify({ fetchedAt, item }));
  } catch {
    // Ignore storage quota errors
  }
  return fetchedAt;
}

export function clearDashboardCache(): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (
        k?.startsWith(STORAGE_KEYS.CACHE_PREFIX) ||
        k?.startsWith(STORAGE_KEYS.RECENT_PREFIX) ||
        k?.startsWith(STORAGE_KEYS.CURRENT_PREFIX)
      ) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage errors
  }
}

const audioMutedListeners = new Set<() => void>();

export function subscribeAudioMuted(listener: () => void): () => void {
  audioMutedListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      audioMutedListeners.delete(listener);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.AUDIO_MUTED || e.key === null) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    audioMutedListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function readAudioMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEYS.AUDIO_MUTED) === "true";
  } catch {
    return false;
  }
}

export function writeAudioMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEYS.AUDIO_MUTED, muted ? "true" : "false");
    audioMutedListeners.forEach((listener) => listener());
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function clearStoredSettings(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEYS.USER_ID);
    window.localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    window.localStorage.removeItem(STORAGE_KEYS.AUDIO_MUTED);
    clearDashboardCache();
    cachedRawKey = null;
    notifyListeners();
    audioMutedListeners.forEach((listener) => listener());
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
