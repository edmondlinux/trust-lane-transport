import { io } from "next/cache";
import type { Tracking } from "@/lib/shipments";

export type TrackingResult =
  | { state: "found"; number: string; tracking: Tracking }
  | { state: "not_found"; number: string }
  /** The shipment records can't be reached right now. */
  | { state: "unavailable"; number: string };

/** The one place where the tracking page asks the backend for a shipment. */
export async function findTracking(number: string): Promise<TrackingResult> {
  // The database driver reads the clock, which may only happen for a real request.
  await io();
  try {
    const { getTracking } = await import("@/server/tracking");
    const tracking = await getTracking(number);
    return tracking ? { state: "found", number, tracking } : { state: "not_found", number };
  } catch (error) {
    console.error(`Looking up ${number} failed:`, error);
    return { state: "unavailable", number };
  }
}
