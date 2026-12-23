"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Disc3, Loader2 } from "lucide-react";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg border border-white/20 bg-[#111115] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-black">
              <Disc3 className="h-6 w-6 vinyl-spin" aria-hidden="true" />
            </div>
            <div>
              <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
                First-Run Calibration
              </span>
              <h2 id="onboarding-title" className="font-editorial text-3xl tracking-tight text-white">
                Connect your <span className="italic text-[var(--accent)]">stats.fm</span> ID
              </h2>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Enter your public <strong className="text-white">stats.fm</strong> user ID or paste your{" "}
            <code className="border border-white/15 bg-black px-1.5 py-0.5 font-mono-num text-xs text-white">
              stats.fm/user/...
            </code>{" "}
            link. Saved locally in your browser&apos;s <code>localStorage</code> and editable anytime in Settings.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label
              htmlFor="statsfm-userid-input"
              className="font-mono-num text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]"
            >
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
              className="w-full border border-white/20 bg-black/70 px-4 py-3 font-mono-num text-sm text-white placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />

            {error && (
              <p
                role="alert"
                className="border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={checking}
              className="mt-1 inline-flex items-center justify-center gap-2 bg-[var(--accent)] px-5 py-3 font-mono-num text-xs font-bold uppercase tracking-wider text-black transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
            >
              {checking ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Verifying profile…
                </>
              ) : (
                <>
                  Enter Listening Archive
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
            Tip: stats.fm app → Profile → Share → Copy link, then paste it above.
          </p>
        </div>
      </div>
    </div>
  );
}
