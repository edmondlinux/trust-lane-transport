/**
 * Draws the icons for the website as an app on a phone or computer. Run it again after
 * changing the logo: npm run images:icons
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createCanvas, Path2D } from "@napi-rs/canvas";
import { logo } from "@/content/logo";

const blue = "#0b47cb";
/** How much room the T takes in the paths of the logo. */
const mark = { width: 55.88, height: 56 };

/**
 * `share` is how much of the icon the T fills. Android cuts some icons into a circle, so
 * those have blue up to the edge and a smaller T.
 */
async function draw(name: string, size: number, share: number, corner: number) {
  const canvas = createCanvas(size, size);
  const context = canvas.getContext("2d");
  context.fillStyle = blue;
  context.beginPath();
  context.roundRect(0, 0, size, size, corner * size);
  context.fill();

  const scale = (size * share) / mark.height;
  context.translate((size - mark.width * scale) / 2, (size - mark.height * scale) / 2);
  context.scale(scale, scale);
  context.fillStyle = "#fff";
  context.fill(new Path2D(logo.mark));
  await writeFile(`public/icons/${name}.png`, await canvas.encode("png"));
}

async function main() {
  await mkdir("public/icons", { recursive: true });
  await Promise.all([
    draw("app-192", 192, 0.625, 0.1875),
    draw("app-512", 512, 0.625, 0.1875),
    draw("app-cut-512", 512, 0.46, 0),
  ]);
}

void main();
