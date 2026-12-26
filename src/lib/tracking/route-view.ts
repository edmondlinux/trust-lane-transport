import type { LngLat, StopRole, Tracking } from "@/lib/shipments";
import { greatCircle } from "@/server/shipments/map";
import { fromMercator, landDots, mercator } from "./dots";
import { distance, type Label, markerRadius, placeLabels } from "./labels";

/** Distance between two dots on a desktop screen, in pixels. */
const dotSpacing = 10;
/** Closest zoom: about 1,000 km across, so a short trip still shows its island. */
const smallestWidth = 9 / 360;
/**
 * Screens the dots must fill: map width and height, then the room for the route.
 * Keep the heights and rooms the same as in RouteMap.
 */
const screens = [
  [320, 380, 240, 268],
  [767, 380, 687, 268],
  [768, 480, 608, 336],
  [1199, 480, 1039, 336],
  [1200, 560, 960, 368],
  [3840, 560, 3600, 368],
];

type Place = { coordinates: LngLat; stop?: { id: string; name: string; role: StopRole; done: boolean } };

export type MapPlace = {
  id: string;
  name: string;
  role: StopRole;
  done: boolean;
  /** In percent of the route's box. */
  left: number;
  top: number;
  /** The shipment is here, so its marker takes the place of the dot or pin. */
  covered: boolean;
  /** Null when there is no room for the name. */
  label: Label | null;
  /** The same for a phone, where everything is closer together. */
  phoneLabel: Label | null;
};

/**
 * What the dotted map shows for one shipment. Null when it won't travel any
 * further than it has, or when no stop has coordinates.
 */
export function routeView({ status, transitTree, position }: Tracking) {
  if (status === "returned" || status === "cancelled") return null;
  const reached = transitTree.findLastIndex((stop) => stop.state !== "upcoming");
  const places: Place[] = [];
  let now = 0;

  function add(place: Place) {
    // Neighbours stay less than half a turn apart, so a Pacific crossing goes the short way.
    const previous = places.at(-1)?.coordinates[0] ?? place.coordinates[0];
    const [longitude, latitude] = place.coordinates;
    const turns = Math.round((previous - longitude) / 360);
    places.push({ ...place, coordinates: [longitude + turns * 360, latitude] });
  }

  transitTree.forEach(({ id, name, role, coordinates }, index) => {
    if (coordinates) add({ coordinates, stop: { id, name, role, done: index <= reached } });
    if (index === reached) {
      if (position) add({ coordinates: position.coordinates });
      now = Math.max(0, places.length - 1);
    }
  });
  if (places.length === 0) return null;

  const line = (from: number, to: number) =>
    places
      .slice(from, to)
      .flatMap((place, i) => greatCircle(place.coordinates, places[from + i + 1].coordinates))
      .map(mercator);
  const travelled = line(0, now);
  const remaining = line(now, places.length - 1);

  // The box around the whole route, never smaller than the closest zoom.
  const points = [...places.map(({ coordinates }) => mercator(coordinates)), ...travelled, ...remaining];
  const range = (values: number[], smallest: number) => {
    const [low, high] = [Math.min(...values), Math.max(...values)];
    const missing = Math.max(0, smallest - (high - low)) / 2;
    return [low - missing, high + missing];
  };
  const [west, east] = range(points.map(({ x }) => x), smallestWidth);
  const [north, south] = range(points.map(({ y }) => y), smallestWidth / 4);
  const [width, height] = [east - west, south - north];

  const step = (width * dotSpacing) / Math.min(1200, (368 * width) / height);
  const half = screens.reduce(
    (most, [screenWidth, screenHeight, roomWidth, roomHeight]) => {
      const scale = Math.min(roomWidth / width, roomHeight / height) * step * 2;
      return [Math.max(most[0], screenWidth / scale), Math.max(most[1], screenHeight / scale)];
    },
    [0, 0],
  );
  const [columns, rows] = [width / step, height / step];
  /** Room for the route on a phone that is 360px wide, and the distance between two dots there. */
  const phoneRoom = [280, 268];
  const phoneSpacing = Math.min(phoneRoom[0] / columns, phoneRoom[1] / rows);

  const path = (line: { x: number; y: number }[]) =>
    line
      .map(({ x, y }, i) => {
        const point = `${((x - west) / step).toFixed(2)} ${((y - north) / step).toFixed(2)}`;
        return `${i ? "L" : "M"}${point}`;
      })
      .join("");
  const spot = (coordinates: LngLat) => {
    const { x, y } = mercator(coordinates);
    return { left: ((x - west) / width) * 100, top: ((y - north) / height) * 100 };
  };

  const known = places.flatMap(({ coordinates, stop }) => (stop ? [{ ...stop, coordinates }] : []));
  // A shipment that hasn't been picked up yet has no marker.
  const marker = status === "pending" ? undefined : mercator(places[now].coordinates);
  /**
   * The stops, the marker and the names, on a screen with this distance between
   * the dots. The route's box stands in the middle of its room. A name may reach
   * out of the room by the `margin`: at the sides, at the top and at the bottom.
   */
  function layOut(spacing: number, room: number[], margin: number[]) {
    const toPixels = ({ x, y }: { x: number; y: number }) => ({
      x: ((x - west) / step) * spacing,
      y: ((y - north) / step) * spacing,
    });
    const spots = known.map(({ name, role, coordinates }) => ({
      name,
      role,
      ...toPixels(mercator(coordinates)),
    }));
    const markerSpot = marker && toPixels(marker);
    const route = [...travelled, ...remaining].map(toPixels);
    const [boxWidth, boxHeight] = [columns * spacing, rows * spacing];
    const beside = Math.max(0, room[0] - boxWidth) / 2 + margin[0];
    const above = Math.max(0, room[1] - boxHeight) / 2;
    const frame = {
      left: -beside,
      right: boxWidth + beside,
      top: -above - margin[1],
      bottom: boxHeight + above + margin[2],
    };
    return { spots, markerSpot, labels: placeLabels(spots, route, markerSpot, frame) };
  }
  // The margins are a little less than the padding in RouteMap. The map fades out at the top.
  const big = layOut(dotSpacing, [608, 336], [74, 40, 66]);
  const phone = layOut(phoneSpacing, phoneRoom, [34, 20, 50]);
  const stops: MapPlace[] = known.map(({ coordinates, ...stop }, index) => ({
    ...stop,
    ...spot(coordinates),
    covered: big.markerSpot !== undefined && distance(big.markerSpot, big.spots[index]) < markerRadius,
    label: big.labels[index],
    phoneLabel: phone.labels[index],
  }));

  // Which way the shipment is heading on the map, clockwise from north.
  const [here, ahead] = [mercator(places[now].coordinates), remaining[1] ?? travelled.at(-2)];
  const direction = remaining[1] ? 1 : -1;
  const heading = ahead
    ? (Math.atan2((ahead.x - here.x) * direction, (here.y - ahead.y) * direction) * 180) / Math.PI
    : 0;

  return {
    columns,
    rows,
    /** West, south, east and north edges of the box. */
    bounds: [...fromMercator(west, south), ...fromMercator(east, north)] as [
      number,
      number,
      number,
      number,
    ],
    dots: landDots(
      {
        left: west,
        top: north,
        step,
        columns: [Math.floor(columns / 2 - half[0]), Math.ceil(columns / 2 + half[0])],
        rows: [Math.floor(rows / 2 - half[1]), Math.ceil(rows / 2 + half[1])],
      },
      phoneSpacing,
    ),
    travelled: path(travelled),
    remaining: path(remaining),
    stops,
    /** Null while the shipment hasn't been picked up. */
    shipment: marker ? { ...spot(places[now].coordinates), heading } : null,
  };
}
