"use client";

import { useId, useRef } from "react";
import { type Motion, useMotion } from "@/components/motion/useMotion";
import { methodIcons } from "@/components/tracking/ShipmentMarker";
import { mapRoutes, worldMap } from "@/content/global-map";
import { cx } from "@/lib/cx";

const { width, height } = worldMap;

/**
 * Routes on the world map, with vehicles that deliver along them. Fills the map
 * around it and also moves that map's pins and dots. Without motion, only the
 * dotted routes show.
 */
export function MapDeliveries() {
  const layer = useRef<HTMLDivElement>(null);
  const id = useId();

  useMotion(layer, animate);

  return (
    <div ref={layer} className="absolute inset-0">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        stroke="currentColor"
        className="absolute inset-0 size-full"
      >
        {mapRoutes.map((route) => (
          <g key={route.id} className={cx(!route.phone && "max-md:hidden")}>
            {/* A wide stroke that grows along the route and uncovers it. */}
            <mask
              id={`${id}-${route.id}`}
              maskUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={width}
              height={height}
            >
              <path
                data-uncover
                d={route.path}
                pathLength="1"
                stroke="white"
                strokeWidth="24"
                strokeDasharray="1"
              />
            </mask>
            <path
              data-dots
              d={route.path}
              strokeLinecap="round"
              mask={`url(#${id}-${route.id})`}
              className="opacity-80 [stroke-dasharray:0_16] [stroke-width:5] md:[stroke-dasharray:0_9] md:[stroke-width:3]"
            />
          </g>
        ))}
      </svg>
      {/* Trails change all the time. On a layer of their own, they do not repaint the dots. */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        fill="none"
        stroke="currentColor"
        className="absolute inset-0 size-full will-change-transform"
      >
        {mapRoutes.map(({ id: route, path, phone }) => (
          <path
            key={route}
            data-trail={route}
            d={path}
            pathLength="1"
            strokeDasharray="1"
            className={cx(
              "opacity-0 [stroke-width:6] md:[stroke-width:3]",
              !phone && "max-md:hidden",
            )}
          />
        ))}
      </svg>
      {mapRoutes.map(({ id: route, method, end: [x, y], phone }) => {
        const Icon = methodIcons[method];
        return (
          <div key={route} className={cx(!phone && "max-md:hidden")}>
            <div
              className="absolute"
              style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}
            >
              <span
                data-ring={route}
                className="absolute -top-5 -left-5 size-10 rounded-full border-2 border-white opacity-0 xl:-top-7 xl:-left-7 xl:size-14"
              />
              <span className="absolute bottom-8 -translate-x-1/2 max-md:hidden xl:bottom-12">
                <span
                  data-tag={route}
                  className="block rounded-control bg-white px-2 py-0.5 text-sm/5 font-semibold text-brand opacity-0"
                >
                  Delivered
                </span>
              </span>
            </div>
            <span data-vehicle={route} className="absolute top-0 left-0 opacity-0 will-change-transform">
              <span className="grid size-5 place-items-center rounded-full bg-white text-brand ring-2 ring-brand md:size-8 xl:size-10">
                <Icon data-icon className="size-3 md:size-4.5 xl:size-5.5" />
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function animate(layer: Element, { gsap, ScrollTrigger, phone }: Motion) {
  const map = layer.parentElement;
  const area = map?.parentElement;
  if (!map || !area) return;
  const inMap = gsap.utils.selector(map);
  const routes = mapRoutes.filter((route) => route.phone || !phone);

  // Vehicles move in screen pixels, so they need the map's current size.
  let scale = map.offsetWidth / width;
  const resize = new ResizeObserver(() => {
    scale = map.offsetWidth / width;
  });
  resize.observe(map);

  // The dash offset runs from 1 to 0. As a style GSAP would round it, so it is an attribute.
  const intro = gsap
    .timeline()
    .from(inMap("[data-dot]"), { scale: 0, duration: 0.4, stagger: 0.03, ease: "back.out(2)" }, 0)
    .from(
      inMap("[data-pin]"),
      { y: phone ? -20 : -48, opacity: 0, duration: 0.7, stagger: 0.12, ease: "bounce.out" },
      0.15,
    )
    .fromTo(
      inMap("[data-uncover]"),
      { attr: { "stroke-dashoffset": 1 } },
      { attr: { "stroke-dashoffset": 0 }, duration: 1.3, stagger: 0.15, ease: "power2.inOut" },
      0.6,
    )
    // Masks are slow to paint and have nothing left to hide.
    .set(inMap("[data-dots]"), { mask: "none" });

  const round = gsap.timeline({ repeat: -1, repeatDelay: 0.6 });
  for (const route of routes) {
    round.add(trip(route), phone ? ">" : route.start);
  }

  function trip({ id, method, duration, end }: (typeof mapRoutes)[number]) {
    const vehicle = inMap(`[data-vehicle="${id}"]`);
    const trail = inMap(`[data-trail="${id}"]`);
    const line = trail[0] as unknown as SVGPathElement;
    const length = line.getTotalLength();
    const steps = 60;
    const points = Array.from({ length: steps + 1 }, (_, i) =>
      line.getPointAtLength((length * i) / steps),
    );
    const moveX = gsap.quickSetter(vehicle, "x", "px");
    const moveY = gsap.quickSetter(vehicle, "y", "px");
    const turn = gsap.quickSetter(inMap(`[data-vehicle="${id}"] [data-icon]`), "rotation", "deg");
    const way = { progress: 0 };

    function place() {
      const step = Math.min(Math.floor(way.progress * steps), steps - 1);
      const rest = way.progress * steps - step;
      const [from, to] = [points[step], points[step + 1]];
      moveX((from.x + (to.x - from.x) * rest) * scale);
      moveY((from.y + (to.y - from.y) * rest) * scale);
      // Only the plane is drawn from above, so only the plane turns.
      if (method === "air") {
        const next = points[Math.min(step + 2, steps)];
        const heading = (a: DOMPoint, b: DOMPoint) =>
          (Math.atan2(b.x - a.x, a.y - b.y) * 180) / Math.PI;
        const [now, soon] = [heading(from, to), next === to ? heading(from, to) : heading(to, next)];
        turn(now + (soon - now) * rest);
      }
    }

    gsap.set(vehicle, { xPercent: -50, yPercent: -50 });
    place();

    const arrival = duration + 0.1;
    // A route ends at a pin or at a dot.
    const at = end.join("-");
    const goal = inMap(`[data-pin="${at}"], [data-dot="${at}"]`);
    return gsap
      .timeline()
      .fromTo(
        vehicle,
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2)" },
        0,
      )
      .set(trail, { opacity: 1 }, 0)
      .fromTo(
        trail,
        { attr: { "stroke-dashoffset": 1 } },
        { attr: { "stroke-dashoffset": 0 }, duration, ease: "sine.inOut" },
        0.1,
      )
      .fromTo(
        way,
        { progress: 0 },
        { progress: 1, duration, ease: "sine.inOut", onUpdate: place },
        0.1,
      )
      .to(vehicle, { opacity: 0, scale: 0.4, duration: 0.3, ease: "power2.in" }, arrival - 0.15)
      .fromTo(
        inMap(`[data-ring="${id}"]`),
        { opacity: 0.9, scale: 0.2 },
        { opacity: 0, scale: 1.5, duration: 1.1, ease: "power2.out", immediateRender: false },
        arrival,
      )
      .to(
        goal,
        { keyframes: { y: [0, phone ? -4 : -10, 0] }, duration: 0.55, ease: "power1.inOut" },
        arrival,
      )
      .fromTo(
        inMap(`[data-tag="${id}"]`),
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" },
        arrival + 0.1,
      )
      .to(trail, { opacity: 0, duration: 0.8 }, arrival + 0.6)
      .to(inMap(`[data-tag="${id}"]`), { opacity: 0, y: -6, duration: 0.3 }, arrival + 1.7);
  }

  const show = gsap.timeline({ paused: true }).add(intro).add("deliveries").add(round);
  // Someone who already sees the map should not watch its pins disappear first.
  if (area.getBoundingClientRect().top < window.innerHeight) show.seek("deliveries");

  // Plays only while the map is on screen.
  ScrollTrigger.create({
    trigger: area,
    start: "top 75%",
    end: "bottom top",
    onToggle: ({ isActive }) => (isActive ? show.play() : show.pause()),
  });

  if (!phone) {
    gsap.fromTo(
      map,
      { y: 28 },
      {
        y: -28,
        ease: "none",
        scrollTrigger: { trigger: area, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  }

  return () => resize.disconnect();
}
