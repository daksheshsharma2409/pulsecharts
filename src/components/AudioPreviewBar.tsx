"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, Repeat, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { Artwork } from "@/components/Artwork";
import {
  readAudioMuted,
  subscribeAudioMuted,
  writeAudioMuted,
} from "@/lib/storage";

export interface PreviewTrackInfo {
  id: number;
  name: string;
  artistNames: string;
  image: string | null;
  previewUrl: string;
  loop?: boolean;
}

interface AudioPreviewBarProps {
  track: PreviewTrackInfo | null;
  toggleTick: number;
  onPlayingChange: (playing: boolean) => void;
  onNext?: () => void;
  onPrev?: () => void;
  onClose: () => void;
}

export function AudioPreviewBar({
  track,
  toggleTick,
  onPlayingChange,
  onNext,
  onPrev,
  onClose,
}: AudioPreviewBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pausedByUserRef = useRef(false);
  const lastToggleTickRef = useRef(toggleTick);
  const persistedMuted = useSyncExternalStore(
    subscribeAudioMuted,
    readAudioMuted,
    () => false,
  );
  const persistedMutedRef = useRef(persistedMuted);
  const [browserFallbackMuted, setBrowserFallbackMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loopOverride, setLoopOverride] = useState<{ trackId: number; loop: boolean } | null>(
    null,
  );

  const muted = persistedMuted || browserFallbackMuted;

  useEffect(() => {
    persistedMutedRef.current = persistedMuted;
  }, [persistedMuted]);

  const trackId = track?.id ?? null;
  const previewUrl = track?.previewUrl ?? null;

  const isLooping =
    track && loopOverride?.trackId === track.id
      ? loopOverride.loop
      : Boolean(track?.loop);

  useEffect(() => {
    onPlayingChange(playing);
  }, [playing, onPlayingChange]);

  useEffect(() => {
    if (toggleTick === lastToggleTickRef.current) return;
    lastToggleTickRef.current = toggleTick;
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      pausedByUserRef.current = false;
      const shouldMute = persistedMutedRef.current;
      if (!shouldMute) {
        setBrowserFallbackMuted(false);
      }
      audio.muted = shouldMute;
      audio.play().catch(() => {});
    } else {
      pausedByUserRef.current = true;
      audio.pause();
    }
  }, [toggleTick]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!previewUrl || !audio) return;

    pausedByUserRef.current = false;
    audio.src = previewUrl;
    audio.volume = 0.65;
    audio.muted = persistedMutedRef.current;

    let cancelled = false;
    let retryCleanup: (() => void) | undefined;

    const attachGestureRecovery = (unmuteOnly: boolean) => {
      const recoverOnGesture = (e: Event) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest?.("[data-audio-control]")) return;
        if (pausedByUserRef.current || cancelled) return;
        const shouldStayMuted = persistedMutedRef.current;
        setBrowserFallbackMuted(false);
        audio.muted = shouldStayMuted;
        if (!unmuteOnly || audio.paused) {
          audio.play().catch(() => {});
        }
        cleanupListeners();
      };
      const cleanupListeners = () => {
        window.removeEventListener("pointerdown", recoverOnGesture, true);
        window.removeEventListener("keydown", recoverOnGesture, true);
      };
      window.addEventListener("pointerdown", recoverOnGesture, true);
      window.addEventListener("keydown", recoverOnGesture, true);
      retryCleanup = cleanupListeners;
    };

    audio.play().catch(() => {
      if (cancelled || pausedByUserRef.current) return;
      // Fallback 1: browsers allow muted autoplay immediately; unmute on first non-control interaction (unless user saved muted)
      audio.muted = true;
      if (!persistedMutedRef.current) {
        setBrowserFallbackMuted(true);
      }
      audio
        .play()
        .then(() => {
          if (!cancelled && !persistedMutedRef.current) {
            attachGestureRecovery(true);
          }
        })
        .catch(() => {
          // Fallback 2: start on first gesture outside audio controls respecting saved mute state
          if (!cancelled) {
            setBrowserFallbackMuted(false);
            audio.muted = persistedMutedRef.current;
            attachGestureRecovery(false);
          }
        });
    });

    return () => {
      cancelled = true;
      retryCleanup?.();
      audio.pause();
    };
  }, [trackId, previewUrl]);

  if (!track) return null;

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      pausedByUserRef.current = false;
      audio.play().catch(() => {});
    } else {
      pausedByUserRef.current = true;
      audio.pause();
    }
  }

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !muted;
    setBrowserFallbackMuted(false);
    writeAudioMuted(nextMuted);
    audio.muted = nextMuted;
  }

  return (
    <div
      data-audio-control
      role="region"
      aria-label="Track audio preview"
      className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/15 bg-[#0d1118]/95 p-3 shadow-2xl backdrop-blur-xl"
    >
      <audio
        ref={audioRef}
        loop={isLooping}
        muted={muted}
        onLoadStart={() => setProgress(0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={() => {
          if (isLooping) return;
          if (onNext) {
            onNext();
          } else {
            setPlaying(false);
            setProgress(0);
          }
        }}
      />
      <Artwork src={track.image} alt={track.name} size={44} rounded="lg" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-white">{track.name}</div>
        <div className="truncate text-xs text-[var(--text-secondary)]">
          {muted ? "Muted — tap speaker to unmute" : track.artistNames}
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {onPrev && (
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous track"
          title="Previous track"
          className="hidden sm:inline-flex rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <SkipBack className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause preview" : "Play preview"}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-black hover:brightness-110 cursor-pointer"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
      </button>

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          title="Next track"
          className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <SkipForward className="h-4 w-4" />
        </button>
      )}

      <button
        type="button"
        onClick={() => setLoopOverride({ trackId: track.id, loop: !isLooping })}
        aria-label={isLooping ? "Disable loop" : "Enable loop"}
        title={isLooping ? "Looping enabled" : "Loop disabled"}
        className={`rounded-full p-2 transition cursor-pointer ${
          isLooping
            ? "bg-[var(--accent-soft)] text-[var(--accent)]"
            : "text-[var(--text-muted)] hover:bg-white/10 hover:text-white"
        }`}
      >
        <Repeat className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Unmute preview" : "Mute preview"}
        title={muted ? "Unmute" : "Mute"}
        className={`rounded-full p-2 transition cursor-pointer ${
          muted
            ? "bg-rose-500/15 text-rose-300"
            : "text-[var(--text-secondary)] hover:bg-white/10 hover:text-white"
        }`}
      >
        {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
      </button>

      <button
        type="button"
        onClick={() => {
          pausedByUserRef.current = true;
          audioRef.current?.pause();
          onClose();
        }}
        aria-label="Dismiss audio preview"
        className="rounded-full p-1.5 text-[var(--text-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
