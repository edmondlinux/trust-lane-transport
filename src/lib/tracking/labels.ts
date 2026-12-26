import type { StopRole } from "@/lib/shipments";

export type Side = "below" | "above" | "right" | "left";
/** Where a stop has its name. Both distances are in pixels. */
export type Label = {
  side: Side;
  /** Between the stop and its name. */
  gap: number;
  /** Sideways, so that a name above or below its stop doesn't run off the screen. */
  shift: number;
};
type Point = { x: number; y: number };
export type Box = { left: number; right: number; top: number; bottom: number };

const height = 24;
/** Longer names are cut off. Keep it the same as the widest label in RouteMap. */
const longest = 240;
/** Half the marker that shows where the shipment is. */
export const markerRadius = 26;
/** The pin of the destination, which stands on its spot. */
const pin = { width: 32, height: 42 };
/** What it costs to cover another stop or its name. */
const blocked = 20;

const overlaps = (a: Box, b: Box) =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const around = ({ x, y }: Point, radius: number): Box => ({
  left: x - radius,
  right: x + radius,
  top: y - radius,
  bottom: y + radius,
});
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/**
 * Picks the side of each stop where its name covers the least: the route, the
 * other stops, the marker and the names already placed. A hub without a free side
 * gets no name on the map. The list of stops has it anyway. All in pixels, and
 * every name stays inside `frame`.
 */
export function placeLabels(
  stops: (Point & { name: string; role: StopRole })[],
  route: Point[],
  marker: Point | undefined,
  frame: Box,
): (Label | null)[] {
  // Points along the route, close enough together that no name slips between them.
  const trail = route.flatMap((point, i) => {
    const next = route[i + 1] ?? point;
    const steps = Math.ceil(distance(point, next) / 6) || 1;
    return Array.from({ length: steps }, (_, step) =>
      around(
        {
          x: point.x + ((next.x - point.x) * step) / steps,
          y: point.y + ((next.y - point.y) * step) / steps,
        },
        3,
      ),
    );
  });

  const covered = (stop: Point) => marker !== undefined && distance(marker, stop) < markerRadius;
  const hasPin = (stop: Point & { role: StopRole }) => stop.role === "destination" && !covered(stop);

  const labels: (Label | null)[] = stops.map(() => null);
  const taken: Box[] = [];
  const endsFirst = [...stops.keys()].sort(
    (a, b) => Number(stops[a].role === "hub") - Number(stops[b].role === "hub"),
  );

  for (const index of endsFirst) {
    const { x, y, name, role } = stops[index];
    // A trip within one city would show the same name twice.
    const named = stops.some(
      (other, i) => labels[i] && other.name === name && distance(other, stops[index]) < 80,
    );
    if (named) continue;

    const near = covered(stops[index]) ? markerRadius + 2 : 12;
    const above = hasPin(stops[index]) ? pin.height + 2 : near;
    const length = Math.min(longest, name.length * 8 + 12);
    const [first, last] = [frame.left + length / 2, frame.right - length / 2];
    const middle = Math.max(first, Math.min(last, x));
    const across = { left: middle - length / 2, right: middle + length / 2 };
    const beside = { top: y - height / 2, bottom: y + height / 2 };
    const spot = (side: Side, gap: number) => {
      const boxes: Record<Side, Box> = {
        below: { ...across, top: y + gap, bottom: y + gap + height },
        above: { ...across, top: y - gap - height, bottom: y - gap },
        right: { ...beside, left: x + gap, right: x + gap + length },
        left: { ...beside, left: x - gap - length, right: x - gap },
      };
      return { side, gap, box: boxes[side] };
    };
    const spots = [
      spot("below", near),
      spot("above", above),
      spot("right", near),
      spot("left", near),
      // Just past a marker that is in the way.
      ...(marker
        ? [
            spot("below", marker.y - y + markerRadius + 2),
            spot("above", y - marker.y + markerRadius + 2),
            spot("right", marker.x - x + markerRadius + 2),
            spot("left", x - marker.x + markerRadius + 2),
          ].filter(
            ({ side, gap }) =>
              gap > (side === "above" ? above : near) && gap < 2 * markerRadius + 4,
          )
        : []),
    ];
    const others = stops.filter((_, i) => i !== index);
    const blocks = [
      ...taken,
      ...(marker ? [around(marker, markerRadius)] : []),
      ...others.map((stop) => around(stop, 8)),
      ...others.filter(hasPin).map((stop) => ({
        left: stop.x - pin.width / 2,
        right: stop.x + pin.width / 2,
        top: stop.y - pin.height,
        bottom: stop.y,
      })),
    ];
    const cost = ({ gap, box }: (typeof spots)[number]) =>
      trail.filter((piece) => overlaps(piece, box)).length +
      blocks.filter((block) => overlaps(block, box)).length * blocked +
      (gap - near) / 4 +
      // Nothing may run off the map.
      (box.left < frame.left || box.right > frame.right ? 100 : 0) +
      (box.top < frame.top || box.bottom > frame.bottom ? 100 : 0);
    const best = spots.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    if (role === "hub" && cost(best) >= blocked) continue;
    taken.push(best.box);
    const shift = best.side === "below" || best.side === "above" ? Math.round(middle - x) : 0;
    labels[index] = { side: best.side, gap: Math.round(best.gap), shift };
  }
  return labels;
}
