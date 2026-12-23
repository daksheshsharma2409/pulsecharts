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

  // 1. Hero reveal timeline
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
      delay: stagger(90),
    });
    cleanups.push(tl);
  }

  // 2. Gentle continuous swaying motion on featured spotlight card
  const swayTargets = root.querySelectorAll("[data-sway]");
  if (swayTargets.length > 0) {
    const swayAnim = animate(swayTargets, {
      translateY: [-4, 4],
      rotate: [-0.45, 0.45],
      duration: 3600,
      direction: "alternate",
      loop: true,
      ease: "inOutSine",
    });
    cleanups.push(swayAnim);
  }

  // 3. Scroll-triggered staggered reveals for each chart grid/list
  const groups = root.querySelectorAll("[data-stagger-group]");
  groups.forEach((group) => {
    const items = group.querySelectorAll("[data-stagger-item]");
    if (items.length === 0) return;

    const anim = animate(items, {
      opacity: [0, 1],
      translateY: [24, 0],
      scale: [0.97, 1],
      delay: stagger(45, { start: 40 }),
      ease: spring({ bounce: 0.2, duration: 650 }),
      autoplay: onScroll({
        target: group as HTMLElement,
        enter: "bottom-=60 top",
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
