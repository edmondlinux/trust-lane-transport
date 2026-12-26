import type { Tracking } from "@/lib/shipments";
import { connectDb } from "./db";
import { ApiError } from "./http";
import { findByTrackingNumber, treeEvents } from "./shipments/service";
import { publicTracking } from "./shipments/tree";

/**
 * Public tracking for server components and routes. Null when the number isn't
 * found. Throws when the database can't be reached.
 */
export async function getTracking(trackingNumber: string): Promise<Tracking | null> {
  await connectDb();
  try {
    const shipment = await findByTrackingNumber(trackingNumber);
    return publicTracking(shipment, await treeEvents(shipment._id, true));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
