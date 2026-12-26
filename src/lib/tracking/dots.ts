import type { LngLat } from "@/lib/shipments";
import land from "./land.json";

/** Web Mercator, as Mapbox draws it. The world runs from 0 to 1 both ways, going right and down. */
export function mercator([longitude, latitude]: LngLat) {
  const angle = Math.PI / 4 + (latitude * Math.PI) / 360;
  return {
    x: longitude / 360 + 0.5,
    y: 0.5 - Math.log(Math.tan(angle)) / (2 * Math.PI),
  };
}

export function fromMercator(x: number, y: number): LngLat {
  const angle = Math.atan(Math.exp((0.5 - y) * 2 * Math.PI));
  return [(x - 0.5) * 360, (angle * 360) / Math.PI - 90];
}

type Range = [first: number, last: number];

type Grid = {
  /** Where the dot at column 0, row 0 sits in the world. */
  left: number;
  top: number;
  /** Distance between two dots, as a share of the world's width. */
  step: number;
  columns: Range;
  rows: Range;
};

export type Dots = {
  path: string;
  /** Phones show the map much smaller, so only every so many dots. */
  phone: { path: string; every: number };
};

/** Smallest distance between dots that still looks like dots, in pixels. */
const phoneSpacing = 4.5;

/**
 * Land as dots, for `DotScreen`.
 * @param spacing Distance between two dots on a phone, in pixels, if it showed them all.
 */
export function landDots(grid: Grid, spacing: number): Dots {
  const every = Math.max(1, Math.round(phoneSpacing / spacing));
  const wider = ([first, last]: Range): Range => [
    Math.floor(first / every),
    Math.ceil(last / every),
  ];
  return {
    path: landRows(grid),
    phone: {
      every,
      path:
        every === 1
          ? ""
          : landRows({
              ...grid,
              step: grid.step * every,
              columns: wider(grid.columns),
              rows: wider(grid.rows),
            }),
    },
  };
}

/** Rows of dots as a path for a stroke with round ends and `stroke-dasharray="0 1"`. */
function landRows({
  left,
  top,
  step,
  columns: [firstColumn, lastColumn],
  rows: [firstRow, lastRow],
}: Grid) {
  const crossings = Array.from({ length: lastRow - firstRow + 1 }, () => [] as number[]);
  const toColumn = (x: number) => (x / land.scale - left) / step;
  const toRow = (y: number) => (y / land.scale - top) / step;

  for (const ring of land.rings) {
    let x1 = toColumn(ring[ring.length - 2]);
    let y1 = toRow(ring[ring.length - 1]);
    for (let i = 0; i < ring.length; i += 2) {
      const x2 = toColumn(ring[i]);
      const y2 = toRow(ring[i + 1]);
      const from = Math.max(firstRow, Math.ceil(Math.min(y1, y2)));
      const to = Math.min(lastRow, Math.ceil(Math.max(y1, y2)) - 1);
      for (let row = from; row <= to; row++) {
        crossings[row - firstRow].push(x1 + ((row - y1) / (y2 - y1)) * (x2 - x1));
      }
      [x1, y1] = [x2, y2];
    }
  }

  // The map repeats sideways, so a route can cross the edge of the world.
  const world = 1 / step;
  let path = "";
  crossings.forEach((row, index) => {
    row.sort((a, b) => a - b);
    for (let turn = -1; turn <= 1; turn++) {
      for (let i = 0; i + 1 < row.length; i += 2) {
        // A little extra on both sides keeps narrow islands on the map.
        const start = Math.max(firstColumn, Math.ceil(row[i] + turn * world - 0.25));
        const end = Math.min(lastColumn, Math.floor(row[i + 1] + turn * world + 0.25));
        if (start <= end) path += `M${start} ${index + firstRow}h${end - start + 0.1}`;
      }
    }
  });
  return path;
}
