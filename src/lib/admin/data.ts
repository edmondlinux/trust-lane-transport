import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { ListInput } from "@/server/shipments/schemas";
import type { Json } from "./types";

/**
 * Everything the admin pages read. Each function first checks who is asking, so
 * no page can show shipments to somebody who isn't logged in.
 */

/** Who is logged in, or null. */
export const findStaff = cache(async () => {
  // The database driver reads the clock, which may only happen for a real request.
  await io();
  const [{ connectDb }, { currentStaff }] = await Promise.all([
    import("@/server/db"),
    import("@/server/auth"),
  ]);
  await connectDb();
  return currentStaff();
});

/** The person who is logged in. Everyone else logs in first, and then comes back to `path`. */
export async function requireLogin(path: string) {
  const staff = await findStaff();
  if (!staff) redirect(`/login?next=${encodeURIComponent(path)}`);
  return staff;
}

const json = <T>(value: T) => JSON.parse(JSON.stringify(value)) as Json<T>;

export async function getShipments(query: ListInput, path: string) {
  await requireLogin(path);
  const [{ listShipments, shipmentStats }, { staffView }] = await Promise.all([
    import("@/server/shipments/service"),
    import("@/server/shipments/tree"),
  ]);
  const [{ items, ...page }, stats] = await Promise.all([listShipments(query), shipmentStats()]);
  return { items: json(items.map(staffView)), ...page, stats };
}

export const getShipment = cache(async (id: string, path: string) => {
  await requireLogin(path);
  const [{ Shipments }, { staffView }] = await Promise.all([
    import("@/server/models"),
    import("@/server/shipments/tree"),
  ]);
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const shipment = await Shipments.findOne({ _id: id, deletedAt: null }).lean();
  if (!shipment) notFound();
  return json(staffView(shipment));
});

/** Which optional services have their keys. The forms tell staff about it. */
export async function readyServices() {
  const { env } = await import("@/server/env");
  return { email: Boolean(env.gmail), addressLookup: Boolean(env.mapboxToken) };
}

/** Everything that was recorded except positions, newest first, and the emails about it. */
export async function getHistory(id: string, path: string) {
  await requireLogin(path);
  const [{ Types }, { listEmails, treeEvents }, { staffEmail, staffEvent }] = await Promise.all([
    import("mongoose"),
    import("@/server/shipments/service"),
    import("@/server/shipments/tree"),
  ]);
  const [events, emails] = await Promise.all([
    treeEvents(new Types.ObjectId(id), false),
    listEmails(id),
  ]);
  return { events: json(events.map(staffEvent).reverse()), emails: json(emails.map(staffEmail)) };
}
