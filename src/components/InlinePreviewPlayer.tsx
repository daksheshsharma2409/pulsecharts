"use client";

import { useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";

export function InlinePreviewPlayer({
  previewUrl,
  title,
}: {
  previewUrl: string | null;
  title: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  if (!previewUrl) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs text-[var(--text-muted)]">
        No audio preview available
      </span>
    );
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 0.7;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <audio
        ref={audioRef}
        src={previewUrl}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause preview of ${title}` : `Play preview of ${title}`}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-black shadow-[0_0_25px_var(--accent-glow)] transition hover:brightness-110 cursor-pointer"
      >
        {playing ? (
          <>
            <Pause className="h-4 w-4" />
            Pause Preview
          </>
        ) : (
          <>
            <Play className="h-4 w-4 translate-x-0.5" />
            Play 30s Preview
          </>
        )}
        <Volume2 className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
      </button>
    </div>
  );
}
