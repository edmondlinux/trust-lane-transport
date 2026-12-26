import type { LngLat } from "@/lib/shipments";
import type { City } from "@/server/cities";

const plainLetters: Record<string, string> = {
  æ: "ae",
  đ: "d",
  ð: "d",
  ə: "a",
  ħ: "h",
  ı: "i",
  ł: "l",
  ø: "o",
  œ: "oe",
  ß: "ss",
  þ: "th",
};

/** "Łódź" and "lodz" are the same city, and so are "St. John’s" and "st johns". */
export const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’‘ʻʼ`.]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[æđðəħıłøœßþ]/g, (letter) => plainLetters[letter]);

/** "Paris" or "Paris, Texas". */
export const cityName = ({ city, state }: City) => (state ? `${city}, ${state}` : city);

/** The country, and which of several places with the same name it is. */
export const cityCountry = ({ country, near }: City) =>
  near ? `${country}, near ${near}` : country;

/** Reads "1.29, 103.85", latitude first, as map apps copy it. */
export function readCoordinates(text: string): LngLat | undefined {
  const parts = text.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
  if (!parts) return undefined;
  const [latitude, longitude] = [Number(parts[1]), Number(parts[2])];
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
    ? [longitude, latitude]
    : undefined;
}
