"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Disc3, Loader2, Sparkles } from "lucide-react";
import { fetchUserProfile } from "@/lib/statsfm";
import { parseStatsFmUserInput } from "@/lib/storage";

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (userId: string) => void;
}

export function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const [input, setInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = parseStatsFmUserInput(input);
    if (!cleaned) {
      setError("Please enter your stats.fm user ID or profile URL.");
      return;
    }

    setChecking(true);
    setError(null);
    try {
      const user = await fetchUserProfile(cleaned);
      if (!user) {
        setError(
          `No public stats.fm user found for "${cleaned}". Double-check your ID or make sure your profile is public.`,
        );
        setChecking(false);
        return;
      }
      onComplete(user.id || cleaned);
    } catch {
      setError(
        "Could not verify the user ID right now (network or API issue). Please check your ID and try again.",
      );
    } finally {
      setChecking(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xl"
    >
      <div className="glass-panel relative w-full max-w-lg overflow-hidden rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[var(--accent-soft)] blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30">
              <Disc3 className="h-6 w-6 vinyl-spin" aria-hidden="true" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                <Sparkles className="h-3 w-3" aria-hidden="true" /> Welcome to Nocturne Charts
              </span>
              <h2 id="onboarding-title" className="font-display text-2xl font-bold tracking-tight">
                Connect your stats.fm ID
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Enter your public <strong className="text-white">stats.fm</strong> user ID (or paste your{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white">
              stats.fm/user/...
            </code>{" "}
            link). It is stored locally in your browser&apos;s <code className="text-xs">localStorage</code> and can be changed anytime in Settings.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label htmlFor="statsfm-userid-input" className="text-xs font-medium text-[var(--text-secondary)]">
              stats.fm User ID or Profile URL
            </label>
            <input
              ref={inputRef}
              id="statsfm-userid-input"
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. your_username or Spotify user ID"
              autoComplete="off"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />

            {error && (
              <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-black transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Verifying profile…
                </>
              ) : (
                <>
                  Enter Listening Studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="text-[11px] text-[var(--text-muted)]">
            Tip: In the stats.fm app, open your Profile → Share → Copy link, and paste it right here.
          </p>
        </div>
      </div>
    </div>
  );
}
