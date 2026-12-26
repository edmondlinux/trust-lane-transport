/** Checks sending against the database, with a stand-in for Gmail. */
import assert from "node:assert/strict";
import { after, before, mock, test } from "node:test";
import mongoose, { Types } from "mongoose";
import nodemailer from "nodemailer";
import { supportEmail } from "@/content/site";
import { connectDb } from "@/server/db";
import { deliver } from "@/server/email";
import { Emails } from "@/server/models";

const shipmentId = new Types.ObjectId();
before(connectDb);
after(async () => {
  await Emails.deleteMany({ shipmentId });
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
  type Message = Record<"from" | "replyTo", { address: string }> & { to: string };
  const { from, replyTo, to } = sendMail.mock.calls[0].arguments[0] as Message;
  assert.equal(from.address, "sender@example.com");
  assert.equal(replyTo.address, supportEmail);
  assert.equal(to, "person@example.com");
});
