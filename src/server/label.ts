import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import type { Types } from "mongoose";
import { customerLabel } from "@/lib/label/contents";
import { drawOn } from "@/lib/label/draw-text";
import { type LabelTools, makeLabel } from "@/lib/label/pdf";
import { Shipments } from "./models";
import { getTracking } from "./tracking";

const readFont = async (name: string) =>
  new Uint8Array(await readFile(join(process.cwd(), "src/fonts", name))).buffer;

let tools: Promise<LabelTools> | undefined;

async function loadTools(): Promise<LabelTools> {
  const [regular, bold] = await Promise.all([
    readFont("Inter-Regular.ttf"),
    readFont("Inter-Bold.ttf"),
  ]);
  return {
    regular,
    bold,
    // Only for letters that Inter doesn't have. Those come from the fonts of the server.
    drawText: (text, style) =>
      drawOn(createCanvas(1, 1) as unknown as HTMLCanvasElement, "sans-serif", text, style),
  };
}

/**
 * The customers' label of a shipment as it is now, to attach to an email. It is the one on the
 * tracking page, so it never has the instructions or complete contacts. Null when the shipment
 * was deleted.
 */
export async function labelFile(shipmentId: Types.ObjectId) {
  const shipment = await Shipments.findOne({ _id: shipmentId, deletedAt: null }, "trackingNumber");
  const tracking = shipment && (await getTracking(shipment.trackingNumber));
  if (!tracking) return null;
  tools ??= loadTools().catch((error) => {
    tools = undefined;
    throw error;
  });
  const file = await makeLabel(customerLabel(tracking), await tools);
  return {
    filename: `shipment-label-${tracking.trackingNumber}.pdf`,
    content: Buffer.from(await file.arrayBuffer()),
    contentType: "application/pdf",
  };
}
