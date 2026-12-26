import type { LngLat, Method, ShipmentMap } from "@/lib/shipments";
import { roadBetween } from "../mapbox";
import type { Shipment } from "../models";
import { lastReached, roleOf, stopState } from "./tree";

/**
 * Moves a point by whole turns until it is less than half a turn from `near`.
 * Without this, a route across the Pacific would be drawn the wrong way round.
 */
function closestTurn([longitude, latitude]: LngLat, near: LngLat | undefined): LngLat {
  if (!near) return [longitude, latitude];
  return [longitude - 360 * Math.round((longitude - near[0]) / 360), latitude];
}

/** The shortest path over the globe, which is roughly how planes and ships travel. */
export function greatCircle(from: LngLat, to: LngLat): LngLat[] {
  const radians = Math.PI / 180;
  const vector = ([longitude, latitude]: LngLat) => {
    const [x, y] = [longitude * radians, latitude * radians];
    return [Math.cos(y) * Math.cos(x), Math.cos(y) * Math.sin(x), Math.sin(y)];
  };
  const [a, b] = [vector(from), vector(to)];
  const angle = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
  // About one point per 100 km. Exactly opposite points have no single shortest path.
  const steps = Math.min(100, Math.ceil(angle / radians));
  if (steps < 2 || Math.PI - angle < 1e-6) return [from, to];

  const line: LngLat[] = [from];
  for (let step = 1; step < steps; step++) {
    const share = step / steps;
    const [p, q] = [Math.sin((1 - share) * angle), Math.sin(share * angle)];
    const [x, y, z] = a.map((value, axis) => (p * value + q * b[axis]) / Math.sin(angle));
    const point: LngLat = [Math.atan2(y, x) / radians, Math.atan2(z, Math.hypot(x, y)) / radians];
    line.push(closestTurn(point, line.at(-1)));
  }
  line.push(closestTurn(to, line.at(-1)));
  return line;
}

async function path(from: LngLat, to: LngLat, method: Method) {
  return (method === "road" && (await roadBetween(from, to))) || greatCircle(from, to);
}

export async function shipmentMap(shipment: Shipment): Promise<ShipmentMap> {
  const { route } = shipment;
  const reached = lastReached(route);
  const stops: { point: LngLat; index: number }[] = [];
  let position: LngLat | undefined;

  // Stops without coordinates are left out, and the line joins their neighbours.
  route.forEach((stop, index) => {
    if (stop.coordinates) {
      const near = index > reached ? (position ?? stops.at(-1)?.point) : stops.at(-1)?.point;
      stops.push({ point: closestTurn(stop.coordinates, near), index });
    }
    if (index === reached && shipment.position) {
      position = closestTurn(shipment.position.coordinates, stops.at(-1)?.point);
    }
  });

  const legs = stops.slice(1).flatMap((to, at) => {
    const from = stops[at];
    const method = route[to.index].method ?? shipment.method;
    if (to.index <= reached) {
      return [{ from: from.point, to: to.point, method, state: "completed" as const }];
    }
    // The leg being travelled is split where the shipment is now.
    if (from.index <= reached && position) {
      return [
        { from: from.point, to: position, method, state: "completed" as const },
        { from: position, to: to.point, method, state: "remaining" as const },
      ];
    }
    return [{ from: from.point, to: to.point, method, state: "remaining" as const }];
  });

  const lines = await Promise.all(
    legs
      .filter(({ from, to }) => from[0] !== to[0] || from[1] !== to[1])
      .map(async ({ from, to, method, state }) => ({
        type: "Feature" as const,
        geometry: { type: "LineString" as const, coordinates: await path(from, to, method) },
        properties: { kind: "route" as const, state, method },
      })),
  );

  const features: ShipmentMap["features"] = [
    ...lines,
    ...stops.map(({ point, index }) => ({
      type: "Feature" as const,
      geometry: { type: "Point" as const, coordinates: point },
      properties: {
        kind: "stop" as const,
        id: String(route[index]._id),
        role: roleOf(route, index),
        state: stopState(route, index),
        name: route[index].name ?? route[index].city,
      },
    })),
  ];
  if (position && shipment.position) {
    features.push({
      type: "Feature",
      geometry: { type: "Point", coordinates: position },
      properties: {
        kind: "position",
        label: shipment.position.label ?? null,
        at: shipment.position.at.toISOString(),
      },
    });
  }

  const points = features.flatMap(({ geometry }) =>
    geometry.type === "Point" ? [geometry.coordinates] : geometry.coordinates,
  );
  const longitudes = points.map(([longitude]) => longitude);
  const latitudes = points.map(([, latitude]) => latitude);
  return {
    type: "FeatureCollection",
    bounds: points.length
      ? [
          Math.min(...longitudes),
          Math.min(...latitudes),
          Math.max(...longitudes),
          Math.max(...latitudes),
        ]
      : null,
    features,
  };
}
