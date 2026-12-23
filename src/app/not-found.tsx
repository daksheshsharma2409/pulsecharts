import Link from "next/link";
import { ArrowLeft, Disc3 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
      <div className="press-panel relative z-10 flex max-w-md flex-col items-center gap-6 p-8 sm:p-10 shadow-2xl">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-black">
          <Disc3 className="h-14 w-14 text-[var(--accent)] vinyl-spin" aria-hidden="true" />
          <span className="font-mono-num absolute -bottom-2 bg-[var(--bg-paper)] px-2.5 py-0.5 text-xs font-bold text-[var(--ink-paper)]">
            404
          </span>
        </div>

        <div className="space-y-2">
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Side B Missing
          </span>
          <h1 className="font-editorial text-4xl tracking-tight text-white">
            Lost in the <span className="italic text-[var(--accent)]">groove</span>
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            This URL doesn&apos;t match any chart, artist, album, or track in Nocturne Press.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-mono-num text-xs font-bold uppercase tracking-wider text-black transition hover:brightness-110"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Return Home
        </Link>
      </div>
    </main>
  );
}
