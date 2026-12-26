import PDFDocument from "pdfkit";
import { encode } from "uqr";
import { pinShape } from "@/components/ui/icons";
import { logo } from "@/content/logo";
import { site, supportEmail } from "@/content/site";
import { packageTypes } from "@/lib/shipments";
import { addressLines } from "@/lib/tracking/places";
import { sizeTexts, valueText, weightTexts } from "@/lib/units";
import type { LabelContents } from "./contents";

/** 4 × 6 inches, the paper of label printers. There are 72 points in an inch. */
const paper = { width: 288, height: 432 };
const left = 14;
const right = paper.width - left;
const bottom = paper.height - left;
const inner = right - left;
const blue = "#0b47cb";

type TextStyle = { width: number; size: number; bold?: boolean; lines?: number };

/** Makes a picture of a text that Inter has no letters for, such as Chinese or Arabic. */
export type DrawText = (
  text: string,
  style: Required<TextStyle>,
) => { height: number; png: () => string };

export type LabelTools = { regular: ArrayBuffer; bold: ArrayBuffer; drawText: DrawText };

/** How big the texts are, and how many lines each of them can have. */
type Fit = { scale: number; people: number; contents: number };
const all = Infinity;
/** With too much text, all of it gets smaller first. Names and addresses are the last to be cut. */
const fits: Fit[] = [
  ...[1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7].map((scale) => ({ scale, people: all, contents: all })),
  ...[12, 9, 7, 6, 5, 4, 3, 2, 1].map((lines) => ({ scale: 0.7, people: all, contents: lines })),
  ...[4, 3, 2, 1].map((lines) => ({ scale: 0.7, people: lines, contents: 1 })),
];

/** The label to stick on a package, as a PDF. */
export async function makeLabel(label: LabelContents, tools: LabelTools) {
  const doc = new PDFDocument({
    size: [paper.width, paper.height],
    margin: 0,
    // It would look for Helvetica otherwise, which the label doesn't need.
    font: "",
    info: { Title: `Shipment label ${label.trackingNumber}`, Author: site.name },
  });
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const finished = new Promise((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk)).on("end", resolve).on("error", reject);
  });
  doc.registerFont("regular", tools.regular).registerFont("bold", tools.bold);

  const goDown = (fit: Fit, isDrawing: boolean) =>
    layout({ doc, label, drawText: tools.drawText, fit, isDrawing });
  goDown(fits.find((fit) => goDown(fit, false) <= bottom) ?? fits.at(-1)!, true);
  doc.end();
  await finished;
  return new Blob(chunks, { type: "application/pdf" });
}

/** Goes down the label, and returns where it ends. */
function layout({
  doc,
  label,
  drawText,
  fit: { scale, people, contents },
  isDrawing,
}: {
  doc: PDFKit.PDFDocument;
  label: LabelContents;
  drawText: DrawText;
  fit: Fit;
  isDrawing: boolean;
}) {
  const { shipper, receiver, details, stops, eta } = label;

  /** Writes below `y`, and returns where the text ends. */
  function write(anyText: string, x: number, y: number, style: TextStyle) {
    const text = anyText.normalize("NFC").replace(/[\r\n]+/g, "\n").replaceAll("\t", " ");
    const { width, bold = false, lines = all } = style;
    const size = style.size * scale;
    doc.font(bold ? "bold" : "regular", size);
    if (!isInFont(doc, text)) {
      const { height, png } = drawText(text, { width, size, bold, lines });
      if (isDrawing) doc.image(png(), x, y, { width, height });
      return y + height;
    }
    const height = Math.min(
      doc.heightOfString(text, { width }),
      lines * doc.currentLineHeight(true),
    );
    if (isDrawing) doc.text(text, x, y, { width, height: height + 0.1, ellipsis: true });
    return y + height;
  }
  /** What something is, and its value below it. */
  const fact = (name: string, value: string, x: number, y: number, width: number, lines = all) =>
    write(value, x, write(name, x, y, { width, size: 7 }), { width, size: 9, bold: true, lines });
  const rule = (y: number, height: number) => {
    if (isDrawing) doc.rect(left, y, inner, height).fill("#000");
    return y + height;
  };

  // The website and the email address stand on the same two lines as the name in the logo.
  if (isDrawing) {
    doc.save().translate(left, left).scale(0.5);
    doc.path(logo.mark).fill(blue).path(logo.name).fill("#000").restore();
    const style = { width: inner, align: "right", baseline: "alphabetic" } as const;
    doc.font("bold", 9).text(site.domain, left, left + 11.7, style);
    doc.font("regular", 7.5).text(supportEmail, left, left + 28, style);
  }
  let y = rule(left + 37, 1.5) + 9;

  // Sender and receiver, with the dot and the pin from the maps on the website
  const x = left + 22;
  const beside = { width: right - x, lines: people };
  const contact = ({ phone, email }: typeof shipper) => [phone, email].filter(Boolean).join(", ");
  const dot = y + 8;
  y = write("From", x, y, { ...beside, size: 7 });
  const sender = [shipper.name, shipper.company].filter(Boolean).join(", ");
  y = write(sender, x, y, { ...beside, size: 9, bold: true });
  y = write(addressLines(shipper).join(", "), x, y, { ...beside, size: 8.5 });
  y = write(contact(shipper), x, y, { ...beside, size: 8.5 }) + 9;
  const pin = y + 1;
  y = write("To", x, y, { ...beside, size: 7 });
  y = write(receiver.name, x, y, { ...beside, size: 15, bold: true });
  if (receiver.company) y = write(receiver.company, x, y, { ...beside, size: 11 });
  for (const line of addressLines(receiver)) y = write(line, x, y, { ...beside, size: 12 });
  y = write(contact(receiver), x, y + 2, { ...beside, size: 8.5 }) + 9;
  if (isDrawing) {
    doc.circle(left + 7, dot, 5).rect(left + 6.25, dot, 1.5, pin + 1 - dot).fill(blue);
    doc.save().translate(left, pin).scale(14 / 32);
    doc.path(pinShape).fill(blue, "even-odd").restore();
  }

  // What it is, beside the code
  y = rule(y, 0.75) + 10;
  const codeSize = 92 * Math.max(scale, 0.85);
  const code = right - codeSize;
  if (isDrawing) drawCode(doc, label.link, code, y, codeSize);
  const caption = { width: codeSize, size: 8, bold: true };
  const codeEnd = write("Scan to track", code, y + codeSize + 8, caption);
  const width = code - 14 - left;
  const half = width / 2;
  const second = left + half;
  y = write("Tracking number", left, y, { width, size: 7 });
  if (isDrawing) doc.font("bold", 12.5).text(label.trackingNumber, left, y, { lineBreak: false });
  y += 20;
  const type = details.packageType && packageTypes[details.packageType];
  y = Math.max(
    fact("Shipment type", label.methodLabel, left, y, half),
    type ? fact("Package type", type, second, y, half) : 0,
  );
  y = Math.max(
    fact("Pieces / quantity", details.pieces.toLocaleString("en-GB"), left, y + 4, half),
    fact("Weight", both(weightTexts(details)), second, y + 4, half),
  );
  const { dimensionsCm: size, sizeUnit, instructions, declaredValue: value } = details;
  if (size) y = fact("Size", both(sizeTexts(size, sizeUnit)), left, y + 4, width);
  y = rule(Math.max(y, codeEnd) + 7, 0.75) + 4;

  // Where it goes, what is in it, and what to look out for
  const via = new Intl.ListFormat("en-GB").format(stops.slice(1, -1));
  const route = `${stops[0]} to ${stops.at(-1)}${via && ` via ${via}`}`;
  y = fact("Route", route, left, y + 4, inner, contents);
  y = fact("What’s in it", details.description, left, y + 4, inner, contents);
  if (instructions) y = fact("Instructions", instructions, left, y + 4, inner, contents);
  const day = (iso: string, timeZone?: string) =>
    new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone }).format(new Date(iso));
  const last = [
    ["Created", day(label.createdAt)],
    // A planned day is the same day everywhere.
    ...(eta ? [["Expected arrival", day(eta, "UTC")]] : []),
    ...(value ? [["Value", valueText(value)]] : []),
  ];
  const third = inner / 3;
  return Math.max(
    ...last.map(([name, text], index) => fact(name, text, left + index * third, y + 4, third)),
  );
}

/** "12.5 kg (27.6 lb)", with the unit that somebody typed first. Each half stays on one line. */
const both = ({ typed, metric, american }: ReturnType<typeof weightTexts>) =>
  [typed, `(${typed === metric ? american : metric})`]
    .map((text) => text.replaceAll(" ", "\u00a0"))
    .join(" ");

/** PDFKit doesn't tell whether a font has all letters of a text, but the open font does. */
function isInFont(doc: PDFKit.PDFDocument, text: string) {
  const { font } = (
    doc as unknown as { _font: { font: { hasGlyphForCodePoint: (code: number) => boolean } } }
  )._font;
  return [...text].every(
    (letter) => /[\n\p{Cf}]/u.test(letter) || font.hasGlyphForCodePoint(letter.codePointAt(0)!),
  );
}

function drawCode(doc: PDFKit.PDFDocument, link: string, x: number, y: number, width: number) {
  // Q means that it still works with a quarter of it scratched or dirty.
  const { data, size } = encode(link, { ecc: "Q", border: 0 });
  const step = width / size;
  data.forEach((row, down) =>
    row.forEach((isDark, along) => {
      if (isDark) doc.rect(x + along * step, y + down * step, step, step);
    }),
  );
  doc.fill("#000").link(x, y, width, width, link);
}
