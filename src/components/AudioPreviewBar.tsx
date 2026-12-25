"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Repeat, Volume2, X } from "lucide-react";
import { Artwork } from "@/components/Artwork";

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
  onClose: () => void;
}

export function AudioPreviewBar({ track, onClose }: AudioPreviewBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pausedByUserRef = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loopOverride, setLoopOverride] = useState<{ trackId: number; loop: boolean } | null>(
    null,
  );

  const isLooping =
    track && loopOverride?.trackId === track.id
      ? loopOverride.loop
      : Boolean(track?.loop);

  useEffect(() => {
    const audio = audioRef.current;
    if (!track || !audio) return;

    pausedByUserRef.current = false;
    audio.src = track.previewUrl;
    audio.volume = 0.65;

    let retryCleanup: (() => void) | undefined;

    audio.play().catch(() => {
      // Browser blocked unmuted autoplay before first gesture: start automatically on first tap/key
      const startOnGesture = () => {
        if (pausedByUserRef.current) return;
        audio.play().catch(() => {});
      };
      window.addEventListener("pointerdown", startOnGesture, { once: true });
      window.addEventListener("keydown", startOnGesture, { once: true });
      retryCleanup = () => {
        window.removeEventListener("pointerdown", startOnGesture);
        window.removeEventListener("keydown", startOnGesture);
      };
    });

    return () => {
      retryCleanup?.();
      audio.pause();
    };
  }, [track]);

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

  return (
    <div
      role="region"
      aria-label="Track audio preview"
      className="fixed bottom-4 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-white/15 bg-[#0d1118]/95 p-3 shadow-2xl backdrop-blur-xl"
    >
      <audio
        ref={audioRef}
        loop={isLooping}
        onLoadStart={() => setProgress(0)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProgress((el.currentTime / el.duration) * 100);
        }}
        onEnded={() => {
          if (!isLooping) {
            setPlaying(false);
            setProgress(0);
          }
        }}
      />
      <Artwork src={track.image} alt={track.name} size={44} rounded="lg" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-white">{track.name}</div>
        <div className="truncate text-xs text-[var(--text-secondary)]">
          {track.artistNames}
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-[var(--accent)] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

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

      <Volume2 className="hidden h-4 w-4 text-[var(--text-muted)] sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? "Pause preview" : "Play preview"}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-black hover:brightness-110 cursor-pointer"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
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
