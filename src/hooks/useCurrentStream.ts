"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchCurrentStream } from "@/lib/statsfm";
import {
  CURRENT_COOLDOWN_MS,
  readCachedCurrentStream,
  writeCachedCurrentStream,
} from "@/lib/storage";
import type { CurrentStreamItem } from "@/types/statsfm";

const MIN_POLL_MS = 20_000;
const MAX_POLL_MS = 60_000;
const IDLE_POLL_MS = 60_000;
const MAX_BACKOFF_MS = 300_000;
const TRACK_END_BUFFER_MS = 2_500;

function computeNextPollDelay(item: CurrentStreamItem | null): number {
  if (item?.isPlaying && item.track.durationMs != null && item.progressMs != null) {
    const remaining = item.track.durationMs - item.progressMs + TRACK_END_BUFFER_MS;
    return Math.min(MAX_POLL_MS, Math.max(MIN_POLL_MS, remaining));
  }
  return IDLE_POLL_MS;
}

interface CurrentState {
  userId: string;
  item: CurrentStreamItem | null;
  fetchedAt: number;
  settled: boolean;
}

export function useCurrentStream(
  userId: string,
  enabled: boolean,
  manualSyncTick: number,
) {
  const [state, setState] = useState<CurrentState>({
    userId: "",
    item: null,
    fetchedAt: 0,
    settled: false,
  });
  const [localSyncTick, setLocalSyncTick] = useState(0);
  const [syncingCurrent, setSyncingCurrent] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const lastSyncTickRef = useRef(0);

  const syncCurrent = useCallback(() => {
    if (!enabled || !userId.trim()) return;
    setLocalSyncTick((t) => t + 1);
  }, [enabled, userId]);

  useEffect(() => {
    if (!enabled || !userId.trim()) return;

    const combinedTick = manualSyncTick + localSyncTick;
    const isManual = combinedTick !== lastSyncTickRef.current;
    lastSyncTickRef.current = combinedTick;

    let cancelled = false;
    let timerId: number | null = null;
    let inFlight: AbortController | null = null;
    let failureCount = 0;
    let lastCheckedAt = 0;

    const clearScheduled = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleNext = (delayMs: number) => {
      clearScheduled();
      if (cancelled || document.visibilityState === "hidden") return;
      timerId = window.setTimeout(() => {
        void poll(false);
      }, delayMs);
    };

    const poll = async (force: boolean) => {
      await Promise.resolve();
      if (cancelled || document.visibilityState === "hidden") return;

      const cached = readCachedCurrentStream(userId);
      if (!force && cached?.isFresh) {
        lastCheckedAt = cached.fetchedAt;
        setState({
          userId,
          item: cached.item,
          fetchedAt: cached.fetchedAt,
          settled: true,
        });
        setNowMs(Date.now());
        const remainingCooldown = Math.max(
          MIN_POLL_MS,
          computeNextPollDelay(cached.item) - (Date.now() - cached.fetchedAt),
        );
        scheduleNext(remainingCooldown);
        return;
      }

      inFlight?.abort();
      const controller = new AbortController();
      inFlight = controller;
      if (force) {
        setSyncingCurrent(true);
      }

      try {
        const item = await fetchCurrentStream(userId, controller.signal);
        if (cancelled) return;
        failureCount = 0;
        const ts = writeCachedCurrentStream(userId, item);
        lastCheckedAt = ts;
        setState({ userId, item, fetchedAt: ts, settled: true });
        setNowMs(ts);
        scheduleNext(computeNextPollDelay(item));
      } catch (err) {
        if (cancelled || (err instanceof Error && err.name === "AbortError")) return;
        failureCount += 1;
        lastCheckedAt = Date.now();
        const backoff = Math.min(MAX_BACKOFF_MS, IDLE_POLL_MS * 2 ** (failureCount - 1));
        setState((prev) => ({
          userId,
          item: prev.userId === userId ? prev.item : cached?.item ?? null,
          fetchedAt: prev.userId === userId ? prev.fetchedAt : cached?.fetchedAt ?? Date.now(),
          settled: true,
        }));
        scheduleNext(backoff);
      } finally {
        if (!cancelled && inFlight === controller) {
          setSyncingCurrent(false);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearScheduled();
        inFlight?.abort();
        return;
      }
      const elapsed = Date.now() - lastCheckedAt;
      if (elapsed >= CURRENT_COOLDOWN_MS) {
        void poll(false);
      } else {
        scheduleNext(Math.max(MIN_POLL_MS, CURRENT_COOLDOWN_MS - elapsed));
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    void poll(isManual);

    return () => {
      cancelled = true;
      clearScheduled();
      inFlight?.abort();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [userId, enabled, manualSyncTick, localSyncTick]);

  const activeItem = state.userId === userId ? state.item : null;
  const activeSettled = enabled && Boolean(userId.trim()) ? state.userId === userId && state.settled : true;
  const isPlaying = Boolean(activeItem?.isPlaying && activeItem.track);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setNowMs(Date.now());
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  let currentProgressMs: number | null = null;
  if (isPlaying && activeItem?.progressMs != null) {
    const elapsedSinceFetch = Math.max(0, nowMs - state.fetchedAt);
    const rawProgress = activeItem.progressMs + elapsedSinceFetch;
    currentProgressMs =
      activeItem.track.durationMs != null
        ? Math.min(activeItem.track.durationMs, rawProgress)
        : rawProgress;
  }

  return {
    currentStream: activeItem,
    currentSettled: activeSettled,
    currentProgressMs,
    syncingCurrent,
    syncCurrent,
  };
}
