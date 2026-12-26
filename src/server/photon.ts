import { z } from "zod";
import {
  type Address,
  hasWord,
  namesIn,
  numbersAround,
  shareOf,
  wordsOf,
} from "@/lib/admin/addresses";
import { plain } from "@/lib/admin/places";
import type { LngLat } from "@/lib/shipments";
import { citiesNear, countryName, hasStates, otherNamesOf } from "./cities";
import { env } from "./env";
import { ApiError } from "./http";

const text = z.string().optional();
const answer = z.object({
  features: z.array(
    z.object({
      geometry: z.object({ coordinates: z.tuple([z.number(), z.number()]) }),
      properties: z.object({
        type: z.string(),
        osm_key: text,
        name: text,
        housenumber: text,
        street: text,
        locality: text,
        district: text,
        city: text,
        county: text,
        state: text,
        postcode: text,
        countrycode: text,
      }),
    }),
  ),
});
type Feature = z.infer<typeof answer>["features"][number];

const answers = new Map<string, { features: Feature[]; until: number }>();

async function ask(query: string, near?: LngLat): Promise<Feature[]> {
  const params = new URLSearchParams([
    ["q", query],
    ["layer", "house"],
    ["layer", "street"],
    // Some streets have an English name too, such as "Asia Africa Avenue" for "Jalan Asia
    // Afrika". Whoever types like the people there wants to read it like that.
    ["lang", /\bjalan\b|[^\P{L}a-z]/iu.test(query) ? "default" : "en"],
    // Many of them turn out to be the same address, so this is more than anybody sees.
    ["limit", "15"],
    ...(near ? [["lon", near[0].toFixed(2)], ["lat", near[1].toFixed(2)]] : []),
  ]);
  const key = String(params);
  const known = answers.get(key);
  if (known && known.until > Date.now()) return known.features;
  const load = (milliseconds: number) =>
    fetch(`${env.photonUrl}/api/?${key}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(milliseconds),
    });
  try {
    // It answers in less than a second, or now and then not at all. Asking again helps.
    const response = await load(2500).catch(() => load(4000));
    if (!response.ok) throw new Error(`Photon answered ${response.status}.`);
    const { features } = answer.parse(await response.json());
    // The public server is free, but only for a few searches. This saves the repeated ones.
    if (answers.size >= 500) answers.delete(answers.keys().next().value!);
    answers.set(key, { features, until: Date.now() + 60 * 60 * 1000 });
    return features;
  } catch (error) {
    console.warn("Address search unavailable:", error instanceof Error ? error.message : error);
    throw new ApiError(
      502,
      "address_search_failed",
      "The address search isn’t answering. You can type the address yourself.",
    );
  }
}

/** Countries that write "12 High Street", and not "Hauptstraße 12". */
const numberFirst = new Set(
  "AE AU BD BS CA CI CN DZ EG FR GB GH HK IE IN JM JP KE KR LK LU MA MC MM MO MT MU MY NG NZ OM PH PK QA SA SG SN TH TN TT TW TZ UG US VN ZA ZM ZW".split(
    " ",
  ),
);

/** Countries where people write their village or suburb, and not the city around it. */
const villageFirst = new Set(["AU", "CA", "GB", "IE", "NZ", "US"]);

/** Photon knows the island of Jakarta, Tokyo only in Japanese, and four names for Yogyakarta. */
const regionNames: [RegExp, string][] = [
  [/^ja[vw]a$|\bjakarta\b/i, "Jakarta"],
  [/\byogyakarta\b/i, "Yogyakarta"],
  [/^東京都$/, "Tokyo"],
];

type Found = Address & {
  /** Photon found the street itself, and not only something in it. */
  isStreet: boolean;
  /** Which of the typed names is the first one in the name of the street or the place. */
  start: number;
  /** How much of that name was typed, from 0 to 1. */
  share: number;
  /** Everything around it: the district, the city, the country and what else they are called. */
  area: string;
  /** How many of the typed names have nothing to do with this address. */
  strange: number;
  /** How far its house number is from the one somebody typed. */
  away: number;
  /** Photon took the house number for the start of a postal code, such as "45" for 45211. */
  onlyCode: boolean;
};

/** Makes an address of what Photon found. Some of its results can't be one. */
async function read(
  { geometry: { coordinates }, properties: place }: Feature,
  typed: string,
): Promise<Found | undefined> {
  if (!place.countrycode) return undefined;
  const { type, name = "", locality, district = locality, county, state } = place;
  let number = place.housenumber?.replaceAll(";", "-");
  let street = (type === "street" ? name : place.street)
    ?.split(";")[0]
    .replace(/^jl\.? /i, "Jalan ")
    // Some have "Jl. Raya Legian No.355, Legian, Kec. Kuta" as their street.
    .replace(/[\s,]+(?:(?:no|nomor|kav|blok)\b.*)?$/i, "");
  // Japan has numbered blocks, and some villages have no names for their streets.
  if (number && /^\d+$/.test(street ?? "")) number = `${street}-${number}`;
  if (number && !/\D/.test(street ?? "")) street = locality ?? district;

  const inHongKong = [place.city, state].includes("Hong Kong");
  const code = inHongKong ? "HK" : place.countrycode;
  const country = countryName(code);
  const postalCode = place.postcode?.split(/[;,]/)[0] ?? null;
  const words = namesIn(typed);

  const cities = await citiesNear(code, coordinates);
  const spaced = (text: string) => ` ${wordsOf(text).join(" ")} `;
  const others = spaced(
    wordsOf(typed)
      .filter((word) => !hasWord(street ?? "", word))
      .join(" "),
  );
  const isTyped = (area = "") => area !== "" && others.includes(spaced(area));
  /** Photon often has the borough or the district here, and not the city of the address. */
  function findCity() {
    // Some have "Menteng, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta" as their city.
    const parts = (place.city ?? (inHongKong ? "Hong Kong" : ""))
      .split(",")
      .map((part) => part.trim().replace(/^(?:dki|kota|kabupaten) /i, ""));
    const known = parts.find((part) => cities.some((other) => plain(other) === plain(part)));
    const city =
      known ??
      parts.find((part) => cities.some((other) => spaced(part).includes(spaced(other)))) ??
      parts[0];
    if (isTyped(city) && (known || city !== district)) return city;
    if (isTyped(district) && villageFirst.has(code)) return district;
    // In Britain, the borough of Dorking is "Mole Valley".
    return known ?? cities.find(isTyped) ?? ((code === "GB" && district) || city || district);
  }
  const city = findCity() ?? null;
  const isLatin = (text: string | null) => /^[\p{Script=Latin}\P{L}]*$/u.test(text ?? "");
  const known = state && (regionNames.find(([names]) => names.test(state))?.[1] ?? state);
  // Berlin, Prague and Bangkok are regions of their own, but no American city is a state.
  const own = hasStates(code) ? null : city;
  const itsRegion = known && (isLatin(known) || !isLatin(city)) ? known : own;
  // Singapore doesn't have any.
  const region = itsRegion === country ? null : itsRegion;

  const shown = [street, city, region, postalCode, country, otherNamesOf(code)].join(" ");
  const isPlace =
    type === "house" &&
    // Bus stops
    place.osm_key !== "highway" &&
    words.some(
      (word) => !hasWord(shown, word) && wordsOf(name).some((other) => other.startsWith(word)),
    );
  if (!street && !isPlace) return undefined;
  const itsAddress = numberFirst.has(code) ? [number, street] : [street, number];
  const address = isPlace
    ? [name, itsAddress.filter(Boolean).join(" ")].filter(Boolean).join(", ")
    : street!;

  const { before, after } = numbersAround(typed, street ?? "", postalCode);
  const numbersIn = (text = ""): string[] => text.toLowerCase().match(/\d+[a-z]?/g) ?? [];
  const typedNumbers = numbersIn(`${before} ${after}`);
  const isHouse = numbersIn(number).some((one) => typedNumbers.includes(one));
  const away = Math.abs(parseInt(numbersIn(number)[0]) - parseInt(typedNumbers[0]));

  const area = [district, place.city, city, county, state, country, otherNamesOf(code)].join(" ");
  return {
    address,
    match: isPlace ? "place" : isHouse ? "house" : "street",
    district: district ?? null,
    city,
    region,
    postalCode,
    country,
    coordinates,
    isStreet: type === "street",
    start: words.findIndex((word) => hasWord(isPlace ? name : street!, word)),
    share: shareOf(isPlace ? name : street!, typed),
    area,
    strange: words.filter((word) => !hasWord(`${address} ${locality} ${area}`, word)).length,
    away: Number.isNaN(away) ? Infinity : away,
    onlyCode:
      !isPlace &&
      !isHouse &&
      typedNumbers.some((one) => postalCode !== one && postalCode?.startsWith(one)),
  };
}

/** Suggestions while somebody types a street address. The best come first. */
export async function searchAddresses(typed: string, near?: LngLat): Promise<Address[]> {
  // Photon finds nothing for "Jl. Sudirman No. 45, RT 1/RW 5, Kec. Tanah Abang", and the
  // wrong things for "District 1".
  const query = typed
    .replace(/\b(?:jl|jln)\b\.?/gi, "Jalan")
    .replace(/\b(?:no|nr|nomor)\b\.?\s*(?=\d|$)|\b(?:r[tw]|district|ward)\b\.?\s*\d+\/?|#\S+/gi, "")
    .replace(/\b(?:kec(?:amatan)?|kel(?:urahan)?|kab(?:upaten)?|prov(?:insi)?)\b\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const search = async (text: string) => {
    const features = text ? await ask(text, near) : [];
    const found = await Promise.all(features.map((feature) => read(feature, query)));
    return found.filter((one) => one !== undefined);
  };
  const found = await search(query);
  const isFound = found.some(
    ({ match, share, strange, onlyCode }) =>
      match !== "place" && share > 0.8 && strange === 0 && !onlyCode,
  );
  // When it doesn't know number 10, it finds other places with a 10 in them.
  const withoutNumbers = query.replace(/[^\s,]*\d[^\s,]*/g, "").replace(/[\s,]+/g, " ").trim();
  if (!isFound && /\d/.test(query)) found.push(...(await search(withoutNumbers)));
  return choose(found, query);
}

/** How many streets, houses or places somebody can choose from, and with all their postal codes. */
const most = { places: 5, suggestions: 10 };

/** Leaves out what doesn't fit, and brings together everything about the same street. */
function choose(found: Found[], typed: string): Address[] {
  // The more of the name somebody typed, the better. The city says nothing about the name.
  const names = namesIn(typed).filter((word) => !found.some(({ area }) => hasWord(area, word)));
  const hits = ({ address }: Found) => names.filter((word) => hasWord(address, word)).length;
  const mostHits = Math.max(...found.map(hits));
  let fitting = found.filter((one) => hits(one) === mostHits);
  // Next to the street itself, shops and hotels with its name are only in the way.
  const streets = fitting.filter(({ match, share }) => match !== "place" && share >= 0.5);
  if (streets.length > 0) fitting = streets;
  // So are the same street in another city, and "Dunman Road" for "Marine Parade Road".
  const least = Math.min(...fitting.map(({ strange }) => strange));
  fitting = fitting.filter(({ strange }) => strange === least);
  const best = Math.max(...fitting.map(({ share }) => share));
  fitting = fitting.filter(({ share }) => share > best / 2 || share === best);
  // "Jalan Sudirman 45" is hardly the one in a town whose postal codes start with 45.
  const likely = new Set(fitting.filter(({ onlyCode }) => !onlyCode).map(lineOf));
  if (likely.size > 0) fitting = fitting.filter((one) => likely.has(lineOf(one)));
  fitting.sort(
    (a, b) =>
      Number(b.match === "house") - Number(a.match === "house") ||
      // "Pennsylvania Avenue, Washington" isn't Washington Avenue in Pennsylvania.
      a.start - b.start ||
      b.share - a.share ||
      Number(b.isStreet) - Number(a.isStreet),
  );

  const groups: Found[][] = [];
  for (const one of fitting) {
    // And next to the very house, other streets in its city.
    const house = fitting.find(
      (other) =>
        other.match === "house" && other.share >= one.share && areaOf(other) === areaOf(one),
    );
    if (house && (one.match !== "house" || one.share < house.share)) continue;
    const group = groups.find(([first]) => isSame(first, one));
    if (!group) groups.push([one]);
    else if (group[0].isStreet === one.isStreet) group.push(one);
  }

  groups.splice(most.places);
  let room = most.suggestions - groups.length;
  return groups.flatMap((group) => {
    const hasTwin = groups.some(
      ([other]) => other !== group[0] && lineOf(other) === lineOf(group[0]),
    );
    let versions = withEachCode(group, typed);
    // Too many to read. Then nobody could tell whether theirs is missing.
    if (versions.length - 1 > room) versions = [{ ...group[0], postalCode: null }];
    room -= versions.length - 1;
    return versions.map(
      ({ address, match, district, city, region, postalCode, country, coordinates }): Address => ({
        address,
        match,
        district: match === "street" && hasTwin ? district : null,
        city,
        region,
        postalCode,
        country,
        coordinates,
      }),
    );
  });
}

/**
 * A long street has several postal codes, and only the person who types can know which one it
 * is. So this gives one suggestion for each, starting with the closest house number.
 */
function withEachCode(group: Found[], typed: string): Found[] {
  const [first] = group;
  if (first.match !== "street") return [first];
  const byCode = new Map<string, Found>();
  for (const one of group.toSorted((a, b) => (a.away === b.away ? 0 : a.away - b.away))) {
    const { postalCode } = one;
    if (postalCode && !byCode.has(postalCode)) byCode.set(postalCode, one);
  }
  if (byCode.size === 0) return [first];
  const code = typedCode(typed, [...byCode.keys()]);
  if (code) return [{ ...(byCode.get(code) ?? first), postalCode: code }];
  return [...byCode.values()].sort((a, b) =>
    a.away === b.away ? a.postalCode!.localeCompare(b.postalCode!) : a.away - b.away,
  );
}

const areaOf = ({ city, region, country }: Address) => plain([city, region, country].join("|"));
const lineOf = (one: Address) => `${plain(one.address)}|${areaOf(one)}`;

function isSame(first: Found, one: Found) {
  if (first.match !== one.match) return false;
  // A city can have several streets with the same name.
  if (one.match === "street") {
    return lineOf(first) === lineOf(one) && (!one.isStreet || first.district === one.district);
  }
  return (
    plain(first.address) === plain(one.address) &&
    first.country === one.country &&
    (first.postalCode ?? areaOf(first)) === (one.postalCode ?? areaOf(one))
  );
}

/** The postal code among the typed words, also when Photon doesn't have it for this street. */
const typedCode = (typed: string, codes: string[]) =>
  codes.find((code) => plain(typed).includes(plain(code))) ??
  typed
    .match(/\d+/g)
    ?.find((one) => codes.some((code) => /^\d+$/.test(code) && code.length === one.length));
