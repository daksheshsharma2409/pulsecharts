import Link from "next/link";
import { ArrowLeft, Disc3 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,215,96,0.12),transparent_60%)]" />

      <div className="glass-panel relative z-10 flex max-w-md flex-col items-center gap-5 rounded-3xl p-8 sm:p-10 shadow-2xl">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-black/60">
          <Disc3 className="h-14 w-14 text-[var(--accent)] vinyl-spin" aria-hidden="true" />
          <span className="font-mono-num absolute -bottom-2 rounded-full border border-white/15 bg-[#07090d] px-2.5 py-0.5 text-xs font-bold text-white">
            404
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Track Not Found
          </span>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">
            Lost in the groove
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            This URL doesn&apos;t match any chart, artist, album, or track in our studio. Let&apos;s spin back to your listening dashboard.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-black transition hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
