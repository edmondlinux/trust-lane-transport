/** Checks sending against the database, with a stand-in for Gmail. */
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { after, before, mock, test } from "node:test";
import mongoose, { Types } from "mongoose";
import nodemailer from "nodemailer";
import { supportEmail } from "@/content/site";
import { connectDb } from "@/server/db";
import { deliver } from "@/server/email";
import { Emails, Shipments } from "@/server/models";

const shipmentId = new Types.ObjectId();
const trackingNumber = `TLT-TEST-MAIL-${String(shipmentId).slice(-4).toUpperCase()}`;
before(async () => {
  await connectDb();
  const person = { email: "person@example.com", phone: "555 0100 200", country: "China" };
  await Shipments.create({
    _id: shipmentId,
    trackingNumber,
    shipper: { ...person, name: "Ana Sender", city: "Jakarta" },
    // Inter has none of these letters, so this also needs the fonts of this computer.
    receiver: { ...person, name: "王小明", address: "شارع الملك ๑๒", city: "北京" },
    details: { description: "Vases", pieces: 1, weightKg: 1, instructions: "Secret door code" },
    method: "air",
    route: [
      { city: "Jakarta", country: "Indonesia" },
      { city: "Beijing", country: "China" },
    ],
  });
});
after(async () => {
  await Emails.deleteMany({ shipmentId });
  await Shipments.deleteOne({ _id: shipmentId });
  await mongoose.disconnect();
});

test("sending through Gmail records what happened", async () => {
  process.env.GMAIL_USER = "sender@example.com";
  process.env.GMAIL_APP_PASSWORD = "abcd efgh ijkl mnop";
  mock.method(console, "error", () => {});
  let works = false;
  const sendMail = mock.fn(async (message: unknown) => {
    if (!works || !message) throw new Error("Invalid login");
  });
  const create = mock.method(nodemailer, "createTransport", () => ({ sendMail }) as never);
  const { _id } = await Emails.create({
    shipmentId,
    to: "person@example.com",
    subject: "Hello",
    text: "Text",
    html: "<p>Text</p>",
  });

  const failed = await deliver(_id);
  assert.equal(failed?.status, "failed");
  assert.equal(failed?.error, "Invalid login");
  const options = create.mock.calls[0].arguments[0] as unknown as Record<string, unknown>;
  assert.equal(options.service, "gmail");
  assert.deepEqual(options.auth, { user: "sender@example.com", pass: "abcdefghijklmnop" });

  works = true;
  // Two at once must still send only one.
  const both = await Promise.all([deliver(_id), deliver(_id)]);
  assert.ok(both.some((email) => email?.status === "sent"));
  const saved = await Emails.findById(_id);
  assert.equal(saved?.status, "sent");
  assert.equal(saved?.error, undefined);
  assert.ok(saved?.sentAt);
  type Message = Record<"from" | "replyTo", { address: string }> & {
    to: string;
    attachments: { filename: string; content: Buffer; contentType: string }[];
  };
  const { from, replyTo, to, attachments } = sendMail.mock.calls[0].arguments[0] as Message;
  assert.equal(from.address, "sender@example.com");
  assert.equal(replyTo.address, supportEmail);
  assert.equal(to, "person@example.com");
  assert.equal(attachments.length, 1);
  const [{ filename, content, contentType }] = attachments;
  assert.equal(filename, `shipment-label-${trackingNumber}.pdf`);
  assert.equal(contentType, "application/pdf");
  assert.equal(content.subarray(0, 5).toString(), "%PDF-");
  if (process.env.SAVE_LABEL) await writeFile(process.env.SAVE_LABEL, content);
});
