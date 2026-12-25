"use client";

import { useCallback, useEffect, useState } from "react";

export function useCooldown(durationSeconds: number) {
  const [untilMs, setUntilMs] = useState(0);
  const [nowMs, setNowMs] = useState(0);

  const active = untilMs > nowMs;
  const remainingSeconds = active
    ? Math.min(durationSeconds, Math.max(1, Math.ceil((untilMs - nowMs) / 1000)))
    : 0;

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [active]);

  const startCooldown = useCallback(() => {
    const now = Date.now();
    setNowMs(now);
    setUntilMs(now + durationSeconds * 1000);
  }, [durationSeconds]);

  const resetCooldown = useCallback(() => {
    setUntilMs(0);
  }, []);

  return { remainingSeconds, startCooldown, resetCooldown };
}
