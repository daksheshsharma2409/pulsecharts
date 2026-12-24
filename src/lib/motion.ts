import { animate, createTimeline, onScroll, spring, stagger } from "animejs";

export function runDashboardChoreography(
  root: HTMLElement | null,
  enabled: boolean,
): () => void {
  if (!root || !enabled) return () => {};

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return () => {};

  const cleanups: Array<{ revert?: () => void }> = [];

  // 1. Crisp Hero Entrance Timeline
  const heroTargets = root.querySelectorAll("[data-reveal]");
  if (heroTargets.length > 0) {
    const tl = createTimeline({
      defaults: {
        ease: spring({ bounce: 0.25, duration: 750 }),
      },
    });
    tl.add(heroTargets, {
      opacity: [0, 1],
      translateY: [28, 0],
      delay: stagger(80),
    });
    cleanups.push(tl);
  }

  // 2. Smooth Numeric Telemetry Count-Up
  const counters = root.querySelectorAll<HTMLElement>("[data-countup]");
  counters.forEach((el) => {
    const targetVal = Number(el.dataset.countup ?? "0");
    if (!Number.isFinite(targetVal) || targetVal <= 0) return;
    const state = { val: 0 };
    const anim = animate(state, {
      val: targetVal,
      duration: 1000,
      ease: "outExpo",
      onUpdate: () => {
        el.textContent = Math.round(state.val).toLocaleString();
      },
    });
    cleanups.push(anim);
  });

  // 3. Gentle Staggered Floating Sway on Spotlight Artist Cards
  const swayTargets = root.querySelectorAll("[data-sway]");
  if (swayTargets.length > 0) {
    const swayAnim = animate(swayTargets, {
      translateY: [-6, 6],
      rotate: [-0.8, 0.8],
      duration: 3400,
      delay: stagger(320),
      direction: "alternate",
      loop: true,
      ease: "inOutSine",
    });
    cleanups.push(swayAnim);
  }

  // 4. Scroll-Triggered Stagger Reveals for Chart Grids & Lists
  const groups = root.querySelectorAll("[data-stagger-group]");
  groups.forEach((group) => {
    const items = group.querySelectorAll("[data-stagger-item]");
    if (items.length === 0) return;

    const anim = animate(items, {
      opacity: [0.1, 1],
      translateY: [32, 0],
      delay: stagger(45, { start: 30 }),
      ease: spring({ bounce: 0.22, duration: 750 }),
      autoplay: onScroll({
        target: group as HTMLElement,
        enter: "bottom-=40 top",
        repeat: false,
      }),
    });
    cleanups.push(anim);
  });

  return () => {
    cleanups.forEach((c) => {
      try {
        c.revert?.();
      } catch {
        // Ignore already-reverted targets on unmount
      }
    });
  };
}
