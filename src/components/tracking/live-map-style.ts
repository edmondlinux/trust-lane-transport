import type { ExpressionSpecification, LayerSpecification, StyleSpecification } from "mapbox-gl";
import type { Label } from "@/lib/tracking/labels";

const brand = "#0b47cb";
const land = "#1f5ad9";
const white = "#ffffff";

const name: ExpressionSpecification = ["coalesce", ["get", "name_en"], ["get", "name"]];
/** Borders and names differ between countries. These are the ones everybody shares. */
const shared: ExpressionSpecification = ["match", ["get", "worldview"], ["all", "US"], true, false];

/**
 * A small Mapbox style in the site's blue. Sea is solid. Land is see-through, so
 * the dots behind the map show, until you zoom in far enough to need streets.
 */
export const liveMapStyle: StyleSpecification = {
  version: 8,
  glyphs: "mapbox://fonts/mapbox/{fontstack}/{range}.pbf",
  sources: {
    streets: { type: "vector", url: "mapbox://mapbox.mapbox-streets-v8" },
  },
  layers: [
    {
      id: "land",
      type: "background",
      paint: {
        "background-color": land,
        "background-opacity": ["interpolate", ["linear"], ["zoom"], 5.5, 0, 8, 1],
      },
    },
    {
      id: "water",
      type: "fill",
      source: "streets",
      "source-layer": "water",
      paint: { "fill-color": brand },
    },
    {
      id: "streets",
      type: "line",
      source: "streets",
      "source-layer": "road",
      minzoom: 11,
      filter: ["match", ["get", "class"], ["secondary", "tertiary", "street"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": white,
        "line-opacity": 0.16,
        "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 11, 0.6, 16, 6],
      },
    },
    {
      id: "main-roads",
      type: "line",
      source: "streets",
      "source-layer": "road",
      minzoom: 6,
      filter: ["match", ["get", "class"], ["motorway", "trunk", "primary"], true, false],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": white,
        "line-opacity": 0.25,
        "line-width": ["interpolate", ["exponential", 1.5], ["zoom"], 6, 0.6, 12, 2, 16, 8],
      },
    },
    {
      id: "borders",
      type: "line",
      source: "streets",
      "source-layer": "admin",
      filter: ["all", ["==", ["get", "admin_level"], 0], ["==", ["get", "maritime"], "false"], shared],
      paint: { "line-color": white, "line-opacity": 0.35, "line-width": 1 },
    },
    {
      id: "countries",
      type: "symbol",
      source: "streets",
      "source-layer": "place_label",
      maxzoom: 7,
      filter: ["all", ["==", ["get", "class"], "country"], shared],
      layout: {
        "text-field": name,
        "text-font": ["DIN Pro Medium", "Arial Unicode MS Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11, 6, 15],
        "text-max-width": 7,
      },
      paint: {
        "text-color": white,
        "text-opacity": 0.7,
        "text-halo-color": brand,
        "text-halo-width": 1.5,
      },
    },
    {
      id: "cities",
      type: "symbol",
      source: "streets",
      "source-layer": "place_label",
      minzoom: 4.5,
      filter: [
        "all",
        ["==", ["get", "class"], "settlement"],
        shared,
        [
          "step",
          ["zoom"],
          ["<=", ["get", "symbolrank"], 7],
          6,
          ["<=", ["get", "symbolrank"], 9],
          8,
          ["<=", ["get", "symbolrank"], 11],
          10,
          ["<=", ["get", "symbolrank"], 14],
          12,
          true,
        ],
      ],
      layout: {
        "text-field": name,
        "text-font": ["DIN Pro Regular", "Arial Unicode MS Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 5, 12, 12, 16],
        "text-max-width": 8,
        "symbol-sort-key": ["get", "symbolrank"],
      },
      paint: { "text-color": white, "text-halo-color": brand, "text-halo-width": 1.5 },
    },
  ],
};

const nameSize = 14;

/**
 * Puts a stop's name in the same place as on the dotted map, where names are 24px
 * high with 6px beside the letters. Mapbox wants the distance from the stop to the
 * middle of the name, or to its near end, in letter sizes.
 */
export function namePlace(label: Label | null) {
  const { side, gap, shift } = label ?? { side: "below", gap: 12, shift: 0 };
  const place = {
    below: { anchor: "center", x: shift, y: gap + 12 },
    above: { anchor: "center", x: shift, y: -gap - 12 },
    right: { anchor: "left", x: gap + 6, y: 0 },
    left: { anchor: "right", x: -gap - 6, y: 0 },
  }[side];
  return { anchor: place.anchor, offset: [place.x / nameSize, place.y / nameSize] };
}

/** The shipment's own route, drawn on top. */
export const shipmentLayers: LayerSpecification[] = [
  {
    id: "route-remaining",
    type: "line",
    source: "shipment",
    filter: ["==", ["get", "state"], "remaining"],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": white, "line-width": 3, "line-dasharray": [0, 2.6] },
  },
  {
    id: "route-travelled",
    type: "line",
    source: "shipment",
    filter: ["all", ["==", ["get", "kind"], "route"], ["==", ["get", "state"], "completed"]],
    layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": white, "line-width": 3 },
  },
  {
    id: "stops",
    type: "circle",
    source: "shipment",
    filter: ["all", ["==", ["get", "kind"], "stop"], ["!=", ["get", "role"], "destination"]],
    paint: {
      "circle-radius": 4,
      "circle-color": ["match", ["get", "state"], "upcoming", brand, white],
      "circle-stroke-color": white,
      "circle-stroke-width": 3,
    },
  },
  {
    id: "stop-names",
    type: "symbol",
    source: "shipment",
    filter: ["==", ["get", "kind"], "stop"],
    layout: {
      "text-field": ["get", "name"],
      "text-font": ["DIN Pro Bold", "Arial Unicode MS Bold"],
      "text-size": nameSize,
      // One line, as wide as the dotted map allows.
      "text-max-width": 240 / nameSize,
      "text-anchor": ["get", "anchor"],
      "text-offset": ["get", "offset"],
    },
    paint: { "text-color": white, "text-halo-color": brand, "text-halo-width": 2.5 },
  },
  {
    // Nothing to see. It keeps names away from the marker, the pin and the stops.
    id: "markers",
    type: "symbol",
    source: "shipment",
    filter: ["in", ["get", "kind"], ["literal", ["marker", "pin", "stop"]]],
    layout: {
      "icon-image": "empty",
      "icon-size": ["match", ["get", "kind"], "marker", 1, "pin", 0.6, 0.3],
      "icon-anchor": ["match", ["get", "kind"], "pin", "bottom", "center"],
      "icon-allow-overlap": true,
    },
  },
];
