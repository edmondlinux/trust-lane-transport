import type { TreeStop } from "@/lib/shipments";

/** "Singapore, Singapore" becomes "Singapore". */
export function tidyPlace(place: string) {
  return [...new Set(place.split(", "))].join(", ");
}

export type Address = {
  address?: string | null;
  city: string;
  region?: string | null;
  postalCode?: string | null;
  country: string;
};

/** Street, "Austin, Texas 78701" and country. The country is left out when it is the city too. */
export function addressLines({ address, city, region, postalCode, country }: Address) {
  // Berlin is a region too, but only "New York, New York" is how people write it.
  const area = region === city && country !== "United States" ? null : region;
  const place = [[city, area].filter(Boolean).join(", "), postalCode].filter(Boolean).join(" ");
  return [address, place, country === city ? null : country].filter((line) => line != null);
}

/** "Jakarta, Indonesia", "Semarang Hub, Indonesia" or "Depot 4, Bandung". */
export function placeName({ name, city, country }: TreeStop) {
  return tidyPlace(`${name}, ${name.includes(city) ? country : city}`);
}
