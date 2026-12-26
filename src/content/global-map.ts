import type { Method } from "@/lib/shipments";

/** The dotted world map. Places on it are in its own pixels. */
export const worldMap = { src: "/images/world-dots.svg", width: 1140, height: 570 };

/** Positions are in the map's own pixels (1140 × 570), measured from the design. */
export const mapPins = [
  { region: "North America", x: 251, y: 205 },
  { region: "Europe", x: 543, y: 225 },
  { region: "West Africa", x: 527, y: 332 },
  { region: "Australia", x: 1003, y: 452 },
];

export const mapDots = [
  [175, 159],
  [212, 175],
  [146, 223],
  [280, 242],
  [242, 260],
  [335, 375],
  [404, 395],
  [527, 167],
  [584, 136],
  [594, 195],
  [631, 184],
  [793, 232],
  [908, 203],
  [888, 299],
] as const;

export const regions = [
  {
    name: "The Americas",
    text: "From Canada and the United States to Brazil, Chile and Argentina.",
  },
  {
    name: "Europe",
    text: "From Ireland to Greece, inside the EU and outside it.",
  },
  {
    name: "Africa and the Middle East",
    text: "From Morocco to South Africa, and from Egypt to the Gulf.",
  },
  {
    name: "Asia and Oceania",
    text: "From India and Japan to Australia and New Zealand.",
  },
];

/**
 * Deliveries that travel over the map, in the map's own pixels. They only show
 * what we do; they are not real shipments. Each path ends at a pin or a dot.
 */
export const mapRoutes: {
  id: string;
  method: Method;
  path: string;
  end: [x: number, y: number];
  /** Seconds on the way. */
  duration: number;
  /** Seconds after the round starts. Phones run the routes one after another. */
  start: number;
  /** Phones only have room for some of the routes. */
  phone: boolean;
}[] = [
  {
    id: "north-america-europe",
    method: "air",
    path: "M251 205C330 70 460 70 543 225",
    end: [543, 225],
    duration: 5,
    start: 0,
    phone: true,
  },
  {
    id: "across-north-america",
    method: "road",
    path: "M146 223C175 240 215 235 251 205",
    end: [251, 205],
    duration: 4,
    start: 6,
    phone: false,
  },
  {
    id: "europe-east-asia",
    method: "rail",
    path: "M543 225C620 170 700 250 793 232S880 215 908 203",
    end: [908, 203],
    duration: 7,
    start: 1.5,
    phone: true,
  },
  {
    id: "brazil-europe",
    method: "sea",
    path: "M404 395C450 380 460 260 543 225",
    end: [543, 225],
    duration: 7,
    start: 7.5,
    phone: false,
  },
  {
    id: "south-china-australia",
    method: "sea",
    path: "M888 299C960 300 1085 370 1003 452",
    end: [1003, 452],
    duration: 7,
    start: 10,
    phone: true,
  },
];
