import type { LngLat } from "@/lib/shipments";
import { env } from "./env";
import { ApiError } from "./http";

const base = "https://api.mapbox.com";

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  const token = env.mapboxToken;
  if (!token) {
    throw new ApiError(503, "mapbox_not_configured", "MAPBOX_ACCESS_TOKEN is not set.");
  }
  const query = new URLSearchParams({ ...params, access_token: token });
  let response: Response;
  try {
    response = await fetch(`${base}${path}?${query}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    throw new ApiError(502, "mapbox_failed", "Mapbox could not be reached.");
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(
      502,
      "mapbox_failed",
      `Mapbox answered ${response.status}${detail?.message ? `: ${detail.message}` : "."}`,
    );
  }
  return response.json() as Promise<T>;
}

export type FoundPlace = { label: string; coordinates: LngLat };

/** `permanent` because we store the result, which Mapbox's terms require. */
export async function geocode(query: string, limit = 5): Promise<FoundPlace[]> {
  const found = await get<{
    features: {
      geometry: { coordinates: LngLat };
      properties: { full_address?: string; name: string };
    }[];
  }>("/search/geocode/v6/forward", {
    // Mapbox refuses semicolons and more than 256 characters.
    q: query.replaceAll(";", " ").slice(0, 256),
    limit: String(limit),
    permanent: "true",
  });
  return found.features.map(({ geometry, properties }) => ({
    label: properties.full_address ?? properties.name,
    coordinates: geometry.coordinates,
  }));
}

const roads = new Map<string, { line: LngLat[]; until: number }>();

/** The road between two points, or null when Mapbox can't give one. */
export async function roadBetween(from: LngLat, to: LngLat): Promise<LngLat[] | null> {
  if (!env.mapboxToken) return null;
  const key = `${from};${to}`;
  const known = roads.get(key);
  if (known && known.until > Date.now()) return known.line;
  try {
    const { routes } = await get<{ routes: { geometry: { coordinates: LngLat[] } }[] }>(
      `/directions/v5/mapbox/driving/${key}`,
      { geometries: "geojson", overview: "simplified" },
    );
    const line = routes[0]?.geometry.coordinates;
    if (!line) return null;
    // Kept briefly in memory so every visitor doesn't cost a request.
    if (roads.size >= 500) roads.delete(roads.keys().next().value!);
    roads.set(key, { line, until: Date.now() + 10 * 60 * 1000 });
    return line;
  } catch (error) {
    console.warn("Road route unavailable:", error instanceof Error ? error.message : error);
    return null;
  }
}
