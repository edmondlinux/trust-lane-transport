import { plain } from "@/lib/admin/places";
import type { LngLat } from "@/lib/shipments";

export type City = {
  city: string;
  /** Such as "Illinois", for countries whose addresses always have one. */
  state: string | null;
  country: string;
  /** A bigger city close by, when the country has more than one place with this name. */
  near: string | null;
  coordinates: LngLat;
};
type Entry = City & { key: string; code: string; stateCode?: string };

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
/** Shorter than what the browser and Node.js call them. */
const shorterNames: Record<string, string> = {
  CD: "DR Congo",
  CG: "Republic of the Congo",
  HK: "Hong Kong",
  MM: "Myanmar",
  MO: "Macau",
};
const otherCountryNames: Record<string, string> = {
  burma: "MM",
  "czech republic": "CZ",
  england: "GB",
  "great britain": "GB",
  holland: "NL",
  "ivory coast": "CI",
  korea: "KR",
  macao: "MO",
  "northern ireland": "GB",
  scotland: "GB",
  "the netherlands": "NL",
  turkey: "TR",
  uae: "AE",
  uk: "GB",
  usa: "US",
  wales: "GB",
};
/** For the countries whose addresses always have a state or a province. */
const states: Record<string, Record<string, string>> = {
  US: {
    AK: "Alaska",
    AL: "Alabama",
    AR: "Arkansas",
    AZ: "Arizona",
    CA: "California",
    CO: "Colorado",
    CT: "Connecticut",
    DC: "District of Columbia",
    DE: "Delaware",
    FL: "Florida",
    GA: "Georgia",
    HI: "Hawaii",
    IA: "Iowa",
    ID: "Idaho",
    IL: "Illinois",
    IN: "Indiana",
    KS: "Kansas",
    KY: "Kentucky",
    LA: "Louisiana",
    MA: "Massachusetts",
    MD: "Maryland",
    ME: "Maine",
    MI: "Michigan",
    MN: "Minnesota",
    MO: "Missouri",
    MS: "Mississippi",
    MT: "Montana",
    NC: "North Carolina",
    ND: "North Dakota",
    NE: "Nebraska",
    NH: "New Hampshire",
    NJ: "New Jersey",
    NM: "New Mexico",
    NV: "Nevada",
    NY: "New York",
    OH: "Ohio",
    OK: "Oklahoma",
    OR: "Oregon",
    PA: "Pennsylvania",
    RI: "Rhode Island",
    SC: "South Carolina",
    SD: "South Dakota",
    TN: "Tennessee",
    TX: "Texas",
    UT: "Utah",
    VA: "Virginia",
    VT: "Vermont",
    WA: "Washington",
    WI: "Wisconsin",
    WV: "West Virginia",
    WY: "Wyoming",
  },
  CA: {
    AB: "Alberta",
    BC: "British Columbia",
    MB: "Manitoba",
    NB: "New Brunswick",
    NL: "Newfoundland and Labrador",
    NS: "Nova Scotia",
    NT: "Northwest Territories",
    NU: "Nunavut",
    ON: "Ontario",
    PE: "Prince Edward Island",
    QC: "Quebec",
    SK: "Saskatchewan",
    YT: "Yukon",
  },
  AU: {
    ACT: "Australian Capital Territory",
    NSW: "New South Wales",
    NT: "Northern Territory",
    QLD: "Queensland",
    SA: "South Australia",
    TAS: "Tasmania",
    VIC: "Victoria",
    WA: "Western Australia",
  },
};
const otherCityNames: Record<string, string> = {
  aarhus: "arhus",
  bangalore: "bengaluru",
  bombay: "mumbai",
  calcutta: "kolkata",
  "den haag": "the hague",
  gothenburg: "goteborg",
  kiev: "kyiv",
  "nur-sultan": "astana",
  rangoon: "yangon",
  saigon: "ho chi minh city",
  "south jakarta": "jakarta",
  "north jakarta": "jakarta",
  "east jakarta": "jakarta",
  "west jakarta": "jakarta",
  "central jakarta": "jakarta",
  "washington dc": "washington",
  "washington, dc": "washington",
};

/** Whether an address there always has a state or a province. */
export const hasStates = (code: string) => code in states;

export const countryName = (code: string) => shorterNames[code] ?? countryNames.of(code) ?? code;

/** What else people call a country: "gb great britain uk". */
export const otherNamesOf = (code: string) =>
  [code, ...Object.keys(otherCountryNames).filter((name) => otherCountryNames[name] === code)]
    .join(" ")
    .toLowerCase();

let loaded: Promise<{ cities: Entry[]; countries: Map<string, string> }> | undefined;

/** Reads the list the first time somebody needs it. The biggest cities come first. */
function load() {
  loaded ??= import("./cities.json").then(({ lines }) => {
    const countries = new Map(Object.entries(otherCountryNames));
    const names = new Map<string, string>();
    const nameOf = (code: string) => {
      const known = names.get(code);
      if (known) return known;
      const name = countryName(code);
      names.set(code, name);
      countries.set(plain(name), code).set(code.toLowerCase(), code);
      return name;
    };
    const cities = lines.split("\n").map((line): Entry => {
      const [city, code, longitude, latitude, extra] = line.split("|");
      const country = nameOf(code);
      return {
        key: plain(city),
        code,
        city,
        state: states[code]?.[extra] ?? null,
        stateCode: code in states ? extra : undefined,
        country,
        near: code in states ? null : (extra ?? null),
        coordinates: [Number(longitude), Number(latitude)],
      };
    });
    return { cities, countries };
  });
  return loaded;
}

const toCity = ({ city, state, country, near, coordinates }: Entry): City => ({
  city,
  state,
  country,
  near,
  coordinates,
});

/** Suggestions while somebody types a city, such as "par", "paris, fr" or "paris, tx". */
export async function searchCities(query: string, limit = 6): Promise<City[]> {
  const { cities } = await load();
  const [name, where = ""] = plain(query).split(",").map((part) => part.trim());
  if (name.length < 2) return [];
  const wanted = otherCityNames[name] ?? name;
  const fits = ({ country, code, state, stateCode }: Entry) =>
    !where ||
    [country, state].some((place) => place && plain(place).startsWith(where)) ||
    [code, stateCode].some((short) => short?.toLowerCase() === where);
  const exact: Entry[] = [];
  const starts: Entry[] = [];
  for (const entry of cities) {
    if (entry.key === wanted && fits(entry)) exact.push(entry);
    else if (starts.length < limit && entry.key.startsWith(wanted) && fits(entry)) {
      starts.push(entry);
    }
  }
  return [...exact, ...starts].slice(0, limit).map(toCity);
}

/** The names of a country's cities within about 40 km of a place. The biggest come first. */
export async function citiesNear(code: string, [longitude, latitude]: LngLat) {
  const { cities } = await load();
  const narrower = Math.cos((latitude * Math.PI) / 180);
  return cities
    .filter(
      ({ code: other, coordinates: [x, y] }) =>
        other === code && Math.hypot((x - longitude) * narrower, y - latitude) < 0.35,
    )
    .map(({ city }) => city);
}

/** The city an address is in, or null when the list doesn't have it. */
export async function findCity(city: string, country: string): Promise<City | null> {
  const { cities, countries } = await load();
  const code = countries.get(plain(country));
  if (!code) return null;
  const typed = plain(city);
  // "Kota Bandung" and "Jakarta Selatan" are how Indonesian addresses write these.
  const short = typed
    .replace(/^(kota|kabupaten|kab\.?) /, "")
    .replace(/^(jakarta|tangerang) (selatan|pusat|barat|timur|utara)$/, "$1");
  const names = [typed, otherCityNames[typed] ?? short];
  const inCountry = cities.filter((entry) => entry.code === code);
  const found =
    inCountry.find(({ key }) => names.includes(key)) ??
    // "New York" is "New York City" here, and "Frankfurt" is "Frankfurt am Main".
    inCountry.find(({ key }) => key.startsWith(`${typed} `));
  return found ? toCity(found) : null;
}
