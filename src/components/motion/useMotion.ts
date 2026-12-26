"use client";

import { type RefObject, useEffect, useEffectEvent } from "react";
import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as Trigger } from "gsap/ScrollTrigger";

export type Motion = {
  gsap: typeof Gsap;
  ScrollTrigger: typeof Trigger;
  /** Phones get fewer and smaller effects. Same width as the `md` breakpoint. */
  phone: boolean;
};

/** Waits until the first page of Home's hero is off. Other work would make it stutter. */
function afterOpening(element: Element | null) {
  const hero = element?.closest("main")?.querySelector("[data-opening]");
  return new Promise<void>((resolve) => {
    if (!hero) return resolve();
    const observer = new MutationObserver(() => {
      observer.disconnect();
      resolve();
    });
    observer.observe(hero, { attributeFilter: ["data-opening"] });
  });
}

/**
 * Loads GSAP after the page is ready and runs `setup` for the element in `scope`.
 *
 * Nothing runs for visitors who ask for reduced motion, so the page has to look
 * finished without it. Everything `setup` creates is undone when the page is
 * left, and set up again when the screen crosses the phone breakpoint.
 */
export function useMotion(
  scope: RefObject<Element | null>,
  setup: (element: Element, motion: Motion) => void | (() => void),
) {
  const run = useEffectEvent(setup);

  useEffect(() => {
    let left = false;
    let media: gsap.MatchMedia | undefined;

    async function start() {
      await afterOpening(scope.current);
      if (left) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      const element = scope.current;
      if (left || !element) return;
      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add(
        {
          motion: "(prefers-reduced-motion: no-preference)",
          phone: "(width < 48rem)",
        },
        ({ conditions }) => {
          if (!conditions?.motion) return;
          return run(element, { gsap, ScrollTrigger, phone: conditions.phone });
        },
      );
    }

    // Without GSAP the page simply stays still.
    start().catch(() => {});
    return () => {
      left = true;
      media?.revert();
    };
  }, [scope]);
}
