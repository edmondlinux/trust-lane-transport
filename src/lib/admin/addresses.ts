import type { LngLat } from "@/lib/shipments";
import { addressLines } from "@/lib/tracking/places";
import { plain } from "./places";

/** A suggestion for a street address. */
export type Address = {
  /** A street, or a place that was found by its name: "Changi Airport, 60 Airport Boulevard". */
  address: string;
  /** With "street", nobody knows whether the house number exists. */
  match: "house" | "place" | "street";
  /** Only there when the city has more than one street with this name. */
  district: string | null;
  city: string | null;
  region: string | null;
  /** Null when a street has too many to list them all. */
  postalCode: string | null;
  country: string;
  coordinates: LngLat;
};

export const wordsOf = (text: string) => plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** "ave" stands for "avenue", "jl" for "jalan" and "s" for "south". */
const standsFor = (word: string, other: string) =>
  word === other ||
  (!/\d/.test(word) &&
    (other.startsWith(word) ||
      (word.length < 5 && new RegExp(`^${[...word].join(".*")}`, "u").test(other))));

/** Which words of a name somebody means with one word. "mg" means two of "Mahatma Gandhi Road". */
function meant(names: string[], word: string) {
  const initials = names.map((name) => name[0]).join("");
  const start = /^[a-z]{2,3}$/.test(word) ? initials.indexOf(word) : -1;
  return names.flatMap((name, index) =>
    standsFor(word, name) ||
    // "Av. Paulista" is the same street as "Avenida Paulista".
    (index === 0 && name.length > 1 && word.startsWith(name)) ||
    (start >= 0 && index >= start && index < start + word.length)
      ? index
      : [],
  );
}

export const hasWord = (text: string, word: string) => meant(wordsOf(text), word).length > 0;

const streetWords =
  "street st road rd avenue ave av lane ln drive dr boulevard blvd place pl square sq court ct way " +
  "jalan jl jln gang gg lorong calle carrer carrera avenida avinguda paseo passeig plaza placa " +
  "rue rua via viale piazza corso strada strasse str platz allee straat laan plein ulica ul gatan " +
  "gade sokak cadde caddesi thanon soi";
const isStreetWord = new Set(streetWords.split(" "));

/** The typed words that say something, without numbers and words like "street". */
export const namesIn = (typed: string) =>
  wordsOf(typed).filter((word) => word.length > 1 && !/\d/.test(word) && !isStreetWord.has(word));

/**
 * How much of a name somebody typed, from 0 to 1. Short words and those for "street" count
 * less: "Calle Mallorca" is "Carrer de Mallorca", but "Dunman Road" isn't "Poole Road".
 */
export function shareOf(name: string, typed: string) {
  const names = wordsOf(name);
  const found = new Set(wordsOf(typed).flatMap((word) => meant(names, word)));
  const sizeOf = (words: string[]) =>
    words.reduce((sum, word) => sum + (word.length < 4 || isStreetWord.has(word) ? 1 : 5), 0);
  return sizeOf(names.filter((_, index) => found.has(index))) / sizeOf(names);
}

const label =
  /^(?:no|nr|nomor|kav|kavling|blok|block|lot|km|rt|rw|lantai|lt|unit|flat|apt|suite|level|floor|bis|ter)\.?$/i;
const houseNumber = /^[#a-z]{0,3}\.?\d{1,5}[a-z]?(?:[-/][\da-z]{1,5})*$/i;
/** Not "RH4 1AY", which is a postal code. */
const onlyNumber = /^\d{1,5}[a-z]?(?:[-/]\d{1,5}[a-z]?)*$/i;

/**
 * The house number that somebody typed, as it stands before or after the street: "12",
 * "No. 45", "Flat 3, 12" or "Blok A5 No. 3".
 */
export function numbersAround(typed: string, street: string, postalCode: string | null) {
  const parts = [...typed.matchAll(/[^\s,]+/g)].map(({ 0: text, index }) => {
    const words = wordsOf(text);
    return {
      text,
      start: index,
      end: index + text.length,
      inStreet: words.length > 0 && words.every((word) => hasWord(street, word)),
    };
  });
  const codeLength = postalCode?.match(/\d+/)?.[0].length;
  const isCode = (text: string) =>
    /^\d+$/.test(text) && (text.length > 4 || text.length === codeLength);

  const first = parts.findIndex(({ inStreet }) => inStreet);
  let from = first;
  while (from > 0 && [label, houseNumber].some((kind) => kind.test(parts[from - 1].text))) from--;
  let last = first;
  while (parts[last + 1]?.inStreet) last++;
  let to = last;
  for (const [index, { text }] of parts.entries()) {
    if (index <= last || first < 0) continue;
    if (houseNumber.test(text) && !isCode(text)) to = index;
    else if (!label.test(text)) break;
  }

  const before = from < first ? typed.slice(parts[from].start, parts[first].start) : "";
  const after = to > last ? typed.slice(parts[last + 1].start, parts[to].end) : "";
  if (/\d/.test(before + after)) {
    return { before: /\d/.test(before) ? before.replace(/[\s,]+$/, "") : "", after };
  }
  // "350 Fifth Ave" is on "5th Avenue", and "Lindn 77" is a typo.
  const index = parts.findIndex(({ text }) => onlyNumber.test(text) && !isCode(text));
  const number = parts[index]?.text ?? "";
  return index > 0 ? { before: "", after: number } : { before: number, after: "" };
}

/** What goes into "Street address". The house number stays where somebody typed it. */
export function streetAddress({ address, match, postalCode }: Address, typed: string) {
  if (match === "place") return address;
  const { before, after } = numbersAround(typed, address, postalCode);
  return [before, address, after].filter(Boolean).join(" ");
}

/** "Setiabudi, Jakarta 12930, Indonesia" */
export const areaOf = ({ district, city, region, postalCode, country }: Address) =>
  [district, ...addressLines({ city: city ?? "", region, postalCode, country })]
    .filter(Boolean)
    .join(", ");
