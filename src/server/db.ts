import mongoose from "mongoose";
import { env } from "./env";
import { Attempts, Emails, Events, Sessions, Shipments, Users } from "./models";

/** Kept on `globalThis` so hot reload doesn't open a new connection each time. */
const cache = globalThis as typeof globalThis & { trustLaneDb?: Promise<void> };

async function open() {
  await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 5000 });
  // Collections and indexes must exist before the first transaction.
  await Promise.all(
    [Shipments, Events, Emails, Users, Sessions, Attempts].map((model) => model.init()),
  );
}

export function connectDb() {
  cache.trustLaneDb ??= open().catch((error) => {
    cache.trustLaneDb = undefined;
    throw error;
  });
  return cache.trustLaneDb;
}
