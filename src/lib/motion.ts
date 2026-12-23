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

  // 1. Hero Masthead & Stage Entrance Timeline
  const heroTargets = root.querySelectorAll("[data-reveal]");
  if (heroTargets.length > 0) {
    const tl = createTimeline({
      defaults: {
        ease: spring({ bounce: 0.3, duration: 850 }),
      },
    });
    tl.add(heroTargets, {
      opacity: [0, 1],
      translateY: [40, 0],
      delay: stagger(90),
    });
    cleanups.push(tl);
  }

  // 2. Numeric Telemetry Count-Up
  const counters = root.querySelectorAll<HTMLElement>("[data-countup]");
  counters.forEach((el) => {
    const targetVal = Number(el.dataset.countup ?? "0");
    if (!Number.isFinite(targetVal) || targetVal <= 0) return;
    const state = { val: 0 };
    const anim = animate(state, {
      val: targetVal,
      duration: 1150,
      ease: "outExpo",
      onUpdate: () => {
        el.textContent = Math.round(state.val).toLocaleString();
      },
    });
    cleanups.push(anim);
  });

  // 3. Visible Continuous Staggered Swaying on Podium & Spotlight Cards
  const swayTargets = root.querySelectorAll("[data-sway]");
  if (swayTargets.length > 0) {
    const swayAnim = animate(swayTargets, {
      translateY: [-8, 8],
      rotate: [-1.25, 1.25],
      duration: 3200,
      delay: stagger(380),
      direction: "alternate",
      loop: true,
      ease: "inOutSine",
    });
    cleanups.push(swayAnim);
  }

  // 4. Scroll-Linked Horizontal Marquee Scrub
  const marquee = root.querySelector<HTMLElement>("[data-scroll-marquee]");
  if (marquee) {
    const scrubAnim = animate(marquee, {
      translateX: [0, -240],
      ease: "linear",
      autoplay: onScroll({
        target: marquee,
        enter: "bottom top",
        leave: "top bottom",
        sync: 0.4,
      }),
    });
    cleanups.push(scrubAnim);
  }

  // 5. Scroll-Triggered Staggered Section Reveals
  const groups = root.querySelectorAll("[data-stagger-group]");
  groups.forEach((group) => {
    const items = group.querySelectorAll("[data-stagger-item]");
    if (items.length === 0) return;

    const anim = animate(items, {
      opacity: [0.15, 1],
      translateY: [44, 0],
      scale: [0.95, 1],
      delay: stagger(55, { start: 40 }),
      ease: spring({ bounce: 0.28, duration: 820 }),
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
