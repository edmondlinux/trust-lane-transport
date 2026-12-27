import type { ClientSession, Types } from "mongoose";
import nodemailer from "nodemailer";
import { after } from "next/server";
import { site, supportEmail } from "@/content/site";
import { methods, statuses } from "@/lib/shipments";
import { env } from "./env";
import { Emails, type Shipment } from "./models";

export type Update = {
  /** Finishes the sentence in the subject, such as "is out for delivery". */
  headline: string;
  place?: string;
  note?: string;
  at: Date;
};

export const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(date);
const formatTime = (date: Date) =>
  `${new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)} UTC`;

const escapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escape = (value: string) => value.replace(/[&<>"']/g, (character) => escapes[character]);

const labelNote = "The shipment label is attached as a PDF.";

export function writeEmail(shipment: Shipment, update: Update, name: string) {
  const from = shipment.route[0];
  const to = shipment.route.at(-1)!;
  const link = `${env.appUrl}/track?number=${encodeURIComponent(shipment.trackingNumber)}`;
  const title = `Your shipment ${update.headline}`;
  const rows: [string, string][] = [
    ["Tracking number", shipment.trackingNumber],
    ["Status", statuses[shipment.status]],
    ["From", `${from.city}, ${from.country}`],
    ["To", `${to.city}, ${to.country}`],
    ["Shipment type", methods[shipment.method]],
  ];
  if (update.place) rows.push(["Location", update.place]);
  if (shipment.deliveredAt) rows.push(["Delivered", formatTime(shipment.deliveredAt)]);
  else if (shipment.eta) rows.push(["Estimated arrival", formatDate(shipment.eta)]);
  rows.push(["Updated", formatTime(update.at)]);

  return {
    subject: `${shipment.trackingNumber}: your shipment ${update.headline}`,
    text: [
      `Hello ${name},`,
      `${title}.`,
      ...(update.note ? [update.note] : []),
      rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      `Track it: ${link}`,
      labelNote,
      `Questions? Reply to this email, or write to ${supportEmail}.`,
      site.name,
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="en"><body style="margin:0;background:#fafafa;font-family:Inter,Arial,sans-serif;color:#000">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border:1px solid #e5e5e5">
<tr><td style="background:#0b47cb;padding:18px 28px"><img src="${escape(env.appUrl)}/images/email-logo.png" width="160" height="48" alt="${site.name}" style="display:block;border:0;color:#fff;font-size:18px;font-weight:700"></td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 12px;font-size:16px">Hello ${escape(name)},</p>
<h1 style="margin:0 0 16px;font-size:24px;line-height:32px">${escape(title)}.</h1>
${update.note ? `<p style="margin:0 0 20px;font-size:16px;line-height:26px;color:#666">${escape(update.note)}</p>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px">
${rows.map(([label, value]) => `<tr><td style="padding:10px 12px 10px 0;border-top:1px solid #e5e5e5;color:#666">${label}</td><td style="padding:10px 0;border-top:1px solid #e5e5e5;font-weight:600">${escape(value)}</td></tr>`).join("\n")}
</table>
<p style="margin:28px 0 0"><a href="${escape(link)}" style="display:inline-block;background:#0b47cb;color:#fff;text-decoration:none;padding:14px 24px;font-size:16px;font-weight:600">Track shipment</a></p>
<p style="margin:28px 0 0;font-size:14px;line-height:22px;color:#666">${labelNote}</p>
<p style="margin:8px 0 0;font-size:14px;line-height:22px;color:#666">Questions? Reply to this email, or write to <a href="mailto:${supportEmail}" style="color:#0b47cb">${supportEmail}</a>.</p>
</td></tr></table></td></tr></table></body></html>`,
  };
}

/** Saves one email per person, in the same transaction as the change it is about. */
export async function queueEmails(
  shipment: Shipment & { _id: Types.ObjectId },
  update: Update,
  session: ClientSession,
) {
  const people = new Map<string, string>();
  for (const who of ["receiver", "shipper"] as const) {
    const { email, name } = shipment[who];
    if (shipment.notifications[who] && !people.has(email)) people.set(email, name);
  }
  if (people.size === 0) return [];
  const saved = await Emails.insertMany(
    [...people].map(([to, name]) => ({
      shipmentId: shipment._id,
      to,
      ...writeEmail(shipment, update, name),
    })),
    { session },
  );
  return saved.map(({ _id }) => _id);
}

/**
 * Sends one saved email with the shipment's label, and records how it went. Returns null if it
 * is already being sent.
 */
export async function deliver(id: Types.ObjectId | string) {
  const stuckSince = new Date(Date.now() - 5 * 60 * 1000);
  const email = await Emails.findOneAndUpdate(
    { _id: id, $or: [{ status: { $ne: "sending" } }, { updatedAt: { $lt: stuckSince } }] },
    { $set: { status: "sending" }, $unset: { error: 1 } },
    { returnDocument: "after" },
  );
  if (!email) return null;

  const { gmail } = env;
  if (!gmail) {
    email.status = "skipped";
    email.error = "GMAIL_USER and GMAIL_APP_PASSWORD are not set.";
    return email.save();
  }
  email.attempts += 1;
  try {
    // The code that makes PDF files is big, so it only loads when there is something to send.
    const { labelFile } = await import("./label");
    const label = await labelFile(email.shipmentId);
    await gmailTransport(gmail).sendMail({
      from: { name: site.name, address: gmail.user },
      replyTo: { name: site.name, address: supportEmail },
      to: email.to,
      subject: email.subject,
      text: email.text,
      html: email.html,
      attachments: label ? [label] : [],
    });
    email.status = "sent";
    email.sentAt = new Date();
  } catch (error) {
    email.status = "failed";
    email.error = error instanceof Error ? error.message : String(error);
    console.error(`Email ${email.id} failed:`, email.error);
  }
  return email.save();
}

export function gmailTransport(auth: { user: string; pass: string }) {
  return nodemailer.createTransport({
    service: "gmail",
    auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

/** Sending is slow, so the person who made the change doesn't wait for it. */
export function sendAfterResponse(ids: Types.ObjectId[]) {
  if (ids.length === 0) return;
  after(async () => {
    for (const id of ids) await deliver(id).catch((error) => console.error(error));
  });
}
