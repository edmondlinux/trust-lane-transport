"use client";

import { useRef } from "react";
import { type Motion, useMotion } from "./useMotion";

/**
 * Scroll effects for the page it is placed in. Elements opt in with an attribute:
 *
 * - `data-reveal`: rises and fades in, one after another.
 * - `data-count`: its number counts up once.
 * - `data-hero-photo`: scrolls slower than the text over it.
 * - `data-parallax`: a photo that moves inside its frame, the parent element.
 *   With the value `wide`, not on phones.
 * - `data-drift`: a frame that moves by this many pixels, not on phones.
 */
export function HomeMotion() {
  const marker = useRef<HTMLSpanElement>(null);

  useMotion(marker, (element, motion) => {
    // Other visited pages stay in the document, so never look outside this one.
    const page = element.closest("main");
    if (!page) return;
    parallax(page, motion);
    reveal(page, motion);
    return countUp(page, motion);
  });

  return <span ref={marker} hidden />;
}

function parallax(page: Element, { gsap, phone }: Motion) {
  const hero = page.querySelector("[data-hero-photo]");
  if (hero) {
    gsap.to(hero, {
      yPercent: phone ? 12 : 24,
      scale: phone ? 1.04 : 1.08,
      ease: "none",
      scrollTrigger: { trigger: hero.parentElement, start: "top top", end: "bottom top", scrub: true },
    });
  }

  for (const photo of page.querySelectorAll<HTMLElement>("[data-parallax]")) {
    if (phone && photo.dataset.parallax === "wide") continue;
    const distance = phone ? 3 : 5;
    gsap.fromTo(
      photo,
      { yPercent: -distance, scale: 1 + (distance + 1) / 50 },
      {
        yPercent: distance,
        ease: "none",
        scrollTrigger: {
          // The section, because a photo in a closed tab has no position.
          trigger: photo.closest("section"),
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  if (phone) return;
  for (const frame of page.querySelectorAll<HTMLElement>("[data-drift]")) {
    const distance = Number(frame.dataset.drift);
    gsap.fromTo(
      frame,
      { y: distance },
      {
        y: -distance,
        ease: "none",
        scrollTrigger: {
          trigger: frame.parentElement,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }
}

/** What is still below the screen. Anything already visible is left alone. */
function below(page: Element, selector: string) {
  return [...page.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.getBoundingClientRect().top > window.innerHeight,
  );
}

function reveal(page: Element, { gsap, ScrollTrigger, phone }: Motion) {
  const elements = below(page, "[data-reveal]");
  if (elements.length === 0) return;
  // Only opacity: hidden elements must stay reachable by keyboard and screen readers.
  gsap.set(elements, { opacity: 0, y: phone ? 18 : 32 });
  ScrollTrigger.batch(elements, {
    start: "top 90%",
    once: true,
    onEnter: (batch) => {
      // After a jump down the page, what was skipped must not hold up what is on screen.
      const passed = batch.filter((element) => element.getBoundingClientRect().bottom < 0);
      if (passed.length > 0) gsap.set(passed, { clearProps: "opacity,transform" });
      const visible = batch.filter((element) => !passed.includes(element));
      if (visible.length === 0) return;
      gsap.to(
        visible,
        {
          opacity: 1,
          y: 0,
          duration: phone ? 0.55 : 0.8,
          stagger: phone ? 0.05 : 0.09,
          ease: "power3.out",
          overwrite: true,
          clearProps: "opacity,transform",
        },
      );
    },
  });
}

function countUp(page: Element, { gsap }: Motion) {
  const restore: (() => void)[] = [];
  for (const element of below(page, "[data-count]")) {
    const text = element.textContent ?? "";
    const [number] = text.match(/\d[\d,]*/) ?? [];
    if (!number) continue;
    const goal = Number(number.replaceAll(",", ""));
    const show = (value: number) => {
      element.textContent = text.replace(number, Math.round(value).toLocaleString("en-US"));
    };
    const counter = { value: 0 };
    gsap.to(counter, {
      value: goal,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => show(counter.value),
      onComplete: () => {
        element.textContent = text;
      },
      scrollTrigger: { trigger: element, start: "top 90%", once: true },
    });
    restore.push(() => {
      element.textContent = text;
    });
  }
  return () => restore.forEach((undo) => undo());
}
