"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import mapboxgl, { type GeoJSONSource } from "mapbox-gl";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PinIcon } from "@/components/ui/icons";
import { cx } from "@/lib/cx";
import type { LngLat, ShipmentMap } from "@/lib/shipments";
import type { Label } from "@/lib/tracking/labels";
import { liveMapStyle, namePlace, shipmentLayers } from "./live-map-style";
import { ShipmentMarker } from "./ShipmentMarker";

/**
 * The Mapbox map in the site's blue, laid over the dotted one. It appears once
 * everything has loaded, at the same place and size, and moves the marker
 * whenever the shipment changes.
 */
export default function LiveMap({
  token,
  number,
  updatedAt,
  view,
  marker,
}: {
  token: string;
  number: string;
  /** A new value makes the map load the route again. */
  updatedAt: string;
  /** What the dotted map underneath shows. */
  view: {
    bounds: [west: number, south: number, east: number, north: number];
    /** Dots from one side of the route's box to the other. Phones show every so many. */
    columns: number;
    phoneEvery: number;
    /** Where each stop has its name, by the stop's id. */
    names: Record<string, { label: Label | null; phoneLabel: Label | null }>;
  };
  /** Null while the shipment hasn't been picked up. */
  marker: ComponentProps<typeof ShipmentMarker> | null;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const reload = useRef<() => Promise<void>>(undefined);
  const latestView = useRef(view);
  const [ready, setReady] = useState(false);
  const [markerElement] = useState(() => document.createElement("div"));
  const [pinElement] = useState(() => document.createElement("div"));

  useEffect(() => {
    latestView.current = view;
  }, [view]);

  useEffect(() => {
    if (!mapboxgl.supported()) return;
    const box = frame.current!.parentElement!.querySelector("[data-route-box]")!;
    const map = new mapboxgl.Map({
      accessToken: token,
      container: canvas.current!,
      style: liveMapStyle,
      projection: "mercator",
      bounds: latestView.current.bounds,
      fitBoundsOptions: { padding: spaceAround(box, frame.current!) },
      maxZoom: 15,
      cooperativeGestures: true,
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
      performanceMetricsCollection: false,
      localFontFamily: getComputedStyle(document.body).fontFamily,
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    const shipment = new mapboxgl.Marker({ element: markerElement });
    const pin = new mapboxgl.Marker({ element: pinElement, anchor: "bottom" });

    /** Mapbox reported a problem. Half a map is worse than the dotted one. */
    let failed = false;
    let shown = false;
    let moved = false;
    const answer = new AbortController();

    // The dots start exactly on those of the dotted map. After that they keep
    // their size at every zoom, and follow the land when it moves.
    const { bounds, columns, phoneEvery } = latestView.current;
    const phone = matchMedia("(width < 48rem)");
    const spacing = (box.getBoundingClientRect().width / columns) * (phone.matches ? phoneEvery : 1);
    dots.current!.style.backgroundSize = `${spacing}px ${spacing}px`;
    function moveDots() {
      const { x, y } = map.project([bounds[0], bounds[3]]);
      dots.current!.style.backgroundPosition = `${x - spacing / 2}px ${y - spacing / 2}px`;
    }
    moveDots();
    map.on("move", moveDots);

    map.on("error", ({ error }) => {
      if (!failed) console.warn(`${shown ? "Mapbox" : "The dotted map stays"}: ${error.message}`);
      failed = true;
    });
    map.on("movestart", (event) => {
      moved ||= Boolean(event.originalEvent);
    });

    async function showRoute() {
      const response = await fetch(`/api/track/${encodeURIComponent(number)}/map`, {
        signal: answer.signal,
      });
      if (!response.ok) throw new Error(`The route didn't load (${response.status}).`);
      const route = (await response.json()) as ShipmentMap;
      const spots = route.features.flatMap(({ geometry, properties }) =>
        geometry.type === "Point" && properties.kind !== "route"
          ? [{ ...properties, coordinates: geometry.coordinates as LngLat }]
          : [],
      );
      const goal = spots.find((spot) => spot.kind === "stop" && spot.role === "destination");
      const now =
        spots.find((spot) => spot.kind === "position") ??
        spots.findLast((spot) => spot.kind === "stop" && spot.state !== "upcoming");
      // At its destination, the shipment takes the pin's place.
      const arrived = String(goal?.coordinates) === String(now?.coordinates);
      const markers = [
        { kind: "marker", marker: shipment, coordinates: now?.coordinates },
        { kind: "pin", marker: pin, coordinates: arrived ? undefined : goal?.coordinates },
      ];
      for (const { marker, coordinates } of markers) {
        if (coordinates) marker.setLngLat(coordinates).addTo(map);
        else marker.remove();
      }

      const { names } = latestView.current;
      const data = {
        type: "FeatureCollection" as const,
        features: [
          ...route.features.map(({ geometry, properties }) => {
            if (properties.kind !== "stop") return { type: "Feature" as const, geometry, properties };
            const name = names[properties.id];
            const place = namePlace((phone.matches ? name?.phoneLabel : name?.label) ?? null);
            return { type: "Feature" as const, geometry, properties: { ...properties, ...place } };
          }),
          ...markers.flatMap(({ kind, coordinates }) =>
            coordinates
              ? [
                  {
                    type: "Feature" as const,
                    geometry: { type: "Point" as const, coordinates },
                    properties: { kind },
                  },
                ]
              : [],
          ),
        ],
      };
      const source = map.getSource<GeoJSONSource>("shipment");
      if (source) {
        source.setData(data);
      } else {
        map.addImage("empty", { width: 48, height: 48, data: new Uint8Array(48 * 48 * 4) });
        map.addSource("shipment", { type: "geojson", data });
        for (const layer of shipmentLayers) map.addLayer(layer);
      }

      if (!moved) {
        map.fitBounds(latestView.current.bounds, {
          padding: spaceAround(box, frame.current!),
          duration: shown ? 800 : 0,
        });
      }
    }

    map.once("load", async () => {
      if (failed) return;
      try {
        await showRoute();
        reload.current = showRoute;
        map.once("idle", () => {
          if (failed) return;
          shown = true;
          setReady(true);
        });
      } catch (error) {
        if (!answer.signal.aborted) console.warn("The dotted map stays:", error);
      }
    });

    return () => {
      answer.abort();
      reload.current = undefined;
      setReady(false);
      map.remove();
    };
  }, [token, number, markerElement, pinElement]);

  useEffect(() => {
    reload.current?.().catch((error) => console.warn("The map wasn't updated:", error));
  }, [updatedAt]);

  return (
    <div
      ref={frame}
      role="region"
      aria-label="Live map"
      inert={!ready}
      className={cx(
        "absolute inset-0 bg-brand transition-opacity duration-500",
        // The zoom buttons would cover the route on a phone, where two fingers do the same.
        "max-md:[&_.mapboxgl-ctrl-group]:hidden",
        ready ? "opacity-100" : "opacity-0",
      )}
    >
      <div
        ref={dots}
        className="absolute inset-0 bg-[radial-gradient(circle_closest-side,white_45%,transparent_55%)] opacity-40"
      />
      <div ref={canvas} className="absolute! inset-0" />
      {marker && createPortal(<ShipmentMarker {...marker} />, markerElement)}
      {createPortal(<PinIcon className="w-7 text-white xl:w-8" />, pinElement)}
    </div>
  );
}

/** Room between an element and its frame, as Mapbox wants it. */
function spaceAround(inner: Element, outer: Element) {
  const [a, b] = [inner.getBoundingClientRect(), outer.getBoundingClientRect()];
  return {
    top: a.top - b.top,
    right: b.right - a.right,
    bottom: b.bottom - a.bottom,
    left: a.left - b.left,
  };
}
