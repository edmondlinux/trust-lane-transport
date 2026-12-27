/**
 * Draws the pictures that social media and chats show with a link to the website: one for all
 * pages, and one for the tracking page. Run it again after changing the headline, the logo or
 * the photos: npm run images:share
 */
import { readFile, writeFile } from "node:fs/promises";
import { createCanvas, GlobalFonts, loadImage, Path2D, type SKRSContext2D } from "@napi-rs/canvas";
import { pinShape } from "@/components/ui/icons";
import { hero } from "@/content/home";
import { logo } from "@/content/logo";
import { site } from "@/content/site";
import { search } from "@/content/tracking";

/** What Facebook, LinkedIn, X and WhatsApp ask for. */
const width = 1200;
const height = 630;
const edge = 64;
const blue = "#0b47cb";

GlobalFonts.registerFromPath("src/fonts/Inter-Regular.ttf", "Regular");
GlobalFonts.registerFromPath("src/fonts/Inter-Bold.ttf", "Bold");

type Box = { x: number; y: number; width: number; height: number };

function start() {
  const canvas = createCanvas(width, height);
  const context = canvas.getContext("2d");
  context.fillStyle = blue;
  context.fillRect(0, 0, width, height);
  return { canvas, context };
}

function drawLogo(context: SKRSContext2D, x: number, y: number, scale: number) {
  context.save();
  context.translate(x, y);
  context.scale(scale, scale);
  context.fillStyle = "#fff";
  context.fill(new Path2D(logo.mark));
  context.fill(new Path2D(logo.name));
  context.restore();
}

function write(
  context: SKRSContext2D,
  text: string,
  x: number,
  y: number,
  { size, bold = false, color = "#fff" }: { size: number; bold?: boolean; color?: string },
) {
  context.font = `${size}px ${bold ? "Bold" : "Regular"}`;
  context.letterSpacing = bold ? `${-size * 0.025}px` : "0px";
  context.fillStyle = color;
  context.fillText(text, x, y);
}

/** Breaks a text into rows that fit. */
function rowsOf(context: SKRSContext2D, text: string, size: number, bold: boolean, most: number) {
  context.font = `${size}px ${bold ? "Bold" : "Regular"}`;
  const rows = [""];
  for (const word of text.split(" ")) {
    const longer = `${rows.at(-1)} ${word}`.trim();
    if (context.measureText(longer).width <= most) rows[rows.length - 1] = longer;
    else rows.push(word);
  }
  return rows;
}

/** Fills the box with the photo. `focus` is the part that stays visible, from 0 to 1. */
async function drawPhoto(
  context: SKRSContext2D,
  file: string,
  box: Box,
  focus: [number, number],
) {
  const photo = await loadImage(await readFile(`public/images/${file}`));
  const scale = Math.max(box.width / photo.width, box.height / photo.height);
  const [w, h] = [box.width / scale, box.height / scale];
  const [x, y] = [(photo.width - w) * focus[0], (photo.height - h) * focus[1]];
  context.drawImage(photo, x, y, w, h, box.x, box.y, box.width, box.height);
}

async function forWebsite() {
  const { canvas, context } = start();
  const photos = 660;
  const right = width - photos;
  const [half, middle] = [right / 2, height / 2];
  await drawPhoto(context, "red-tanker.jpg", { x: photos, y: 0, width: right, height: middle }, [0.5, 0.5]);
  await drawPhoto(context, "hero/pets.jpg", { x: photos, y: middle, width: half, height: middle }, [0.52, 0.2]);
  await drawPhoto(context, "hero/cars.jpg", { x: photos + half, y: middle, width: half, height: middle }, [0.5, 0.5]);

  drawLogo(context, edge, edge, 1.15);
  const size = 62;
  hero.mobileLines.forEach((row, index) =>
    write(context, row, edge, 310 + index * size * 1.14, { size, bold: true }),
  );
  write(context, site.domain, edge, height - edge, { size: 27 });
  return canvas.encode("jpeg", 88);
}

async function forTracking() {
  const { canvas, context } = start();
  const map = await loadImage(await readFile("public/images/world-dots.svg"));
  const mapWidth = 1060;
  context.globalAlpha = 0.34;
  context.drawImage(map, 440, 70, mapWidth, (mapWidth * map.height) / map.width);
  context.globalAlpha = 1;

  // A route that is on its way: solid behind the shipment, dotted in front of it.
  const from = { x: 775, y: 425 };
  const to = { x: 1100, y: 195 };
  const bend = { x: 850, y: 190 };
  const at = (share: number) => ({
    x: (1 - share) ** 2 * from.x + 2 * share * (1 - share) * bend.x + share ** 2 * to.x,
    y: (1 - share) ** 2 * from.y + 2 * share * (1 - share) * bend.y + share ** 2 * to.y,
  });
  const line = (start: number, end: number) => {
    context.beginPath();
    for (let step = 0; step <= 60; step++) {
      const { x, y } = at(start + ((end - start) * step) / 60);
      context.lineTo(x, y);
    }
    context.stroke();
  };
  const now = 0.58;
  context.strokeStyle = "#fff";
  context.lineCap = "round";
  context.lineWidth = 7;
  line(0, now);
  context.setLineDash([0.1, 16]);
  line(now, 0.97);
  context.setLineDash([]);

  const dot = ({ x, y }: { x: number; y: number }, radius: number, color: string) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  };
  dot(from, 16, "#fff");
  dot(from, 7, blue);
  dot(at(now), 38, "rgb(255 255 255 / 0.25)");
  dot(at(now), 21, "#fff");
  dot(at(now), 12, blue);
  const pin = 2.6;
  context.save();
  context.translate(to.x - 16 * pin, to.y - 30 * pin);
  context.scale(pin, pin);
  context.fillStyle = "#fff";
  context.fill(new Path2D(pinShape), "evenodd");
  context.restore();

  drawLogo(context, edge, edge, 1.15);
  const size = 82;
  const rows = rowsOf(context, search.title, size, true, 520);
  rows.forEach((row, index) =>
    write(context, row, edge, 292 + index * size * 1.08, { size, bold: true }),
  );
  const below = 292 + (rows.length - 1) * size * 1.08 + 62;
  rowsOf(context, search.text, 28, false, 500).forEach((row, index) =>
    write(context, row, edge, below + index * 40, { size: 28 }),
  );
  write(context, site.domain, edge, height - edge, { size: 27 });
  return canvas.encode("jpeg", 90);
}

async function main() {
  await writeFile("src/app/opengraph-image.jpg", await forWebsite());
  await writeFile("src/app/track/opengraph-image.jpg", await forTracking());
}

main();
