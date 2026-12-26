/** Tries every service in .env.local for real. Sends no email. */
import mongoose from "mongoose";
import { connectDb } from "@/server/db";
import { gmailTransport } from "@/server/email";
import { env } from "@/server/env";
import { geocode } from "@/server/mapbox";
import { searchAddresses } from "@/server/photon";

async function check(name: string, isSet: boolean, run: () => Promise<unknown>) {
  if (!isSet) return console.log(`-  ${name}: not set yet`);
  try {
    await run();
    console.log(`OK ${name}`);
  } catch (error) {
    process.exitCode = 1;
    console.log(`X  ${name}: ${error instanceof Error ? error.message : error}`);
  }
}

async function main() {
  await check("Database", true, connectDb);
  await check("Gmail", Boolean(env.gmail), () => gmailTransport(env.gmail!).verify());
  await check("Address search (Photon)", true, () => searchAddresses("10 Downing Street London"));
  await check("Mapbox server token", Boolean(env.mapboxToken), () => geocode("Jakarta", 1));
  await check("Mapbox public token", Boolean(process.env.NEXT_PUBLIC_MAPBOX_TOKEN), async () => {
    if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN!.startsWith("pk.")) {
      throw new Error("It must start with pk. Never put a secret token here.");
    }
  });
  await mongoose.disconnect();
}

main();
