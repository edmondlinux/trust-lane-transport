import type { DrawText } from "./pdf";

/** Pixels for each point of the label, which makes 432 to the inch. */
const sharpness = 6;

const words = new Intl.Segmenter("en", { granularity: "word" });
const letters = new Intl.Segmenter("en", { granularity: "grapheme" });

/**
 * Writes with the fonts of this computer, so that names and addresses in Chinese, Arabic, Thai
 * and all other scripts are on the label too.
 */
export const drawText: DrawText = (text, style) =>
  drawOn(
    document.createElement("canvas"),
    getComputedStyle(document.body).fontFamily,
    text,
    style,
  );

/** The same on any canvas. The server has its own kind, for the labels in emails. */
export function drawOn(
  canvas: HTMLCanvasElement,
  fontFamily: string,
  text: string,
  { width, size, bold, lines }: Parameters<DrawText>[1],
): ReturnType<DrawText> {
  const context = canvas.getContext("2d", { alpha: false })!;
  const font = `${bold ? 700 : 400} ${size * sharpness}px ${fontFamily}`;
  context.font = font;
  const fits = (row: string) => context.measureText(row.trimEnd()).width <= width * sharpness;

  const rows = text.split("\n").flatMap((paragraph) => wrap(paragraph, fits));
  if (rows.length > lines) {
    rows.length = lines;
    let last = rows[lines - 1].trimEnd();
    while (last && !fits(`${last}…`)) last = last.slice(0, -1);
    rows[lines - 1] = `${last}…`;
  }
  const lineHeight = size * 1.4;
  return {
    height: rows.length * lineHeight,
    png() {
      canvas.width = Math.round(width * sharpness);
      canvas.height = Math.round(rows.length * lineHeight * sharpness);
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#000";
      // A canvas forgets its font when it gets another size.
      context.font = font;
      context.textAlign = "left";
      context.direction = /^\P{L}*[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text) ? "rtl" : "ltr";
      rows.forEach((row, index) => {
        context.fillText(row.trimEnd(), 0, (index + 0.75) * lineHeight * sharpness);
      });
      return canvas.toDataURL();
    },
  };
}

/** Breaks a text into rows, also in Chinese, Japanese and Thai, which have no spaces. */
function wrap(text: string, fits: (row: string) => boolean) {
  const parts: string[] = [];
  for (const { segment, isWordLike } of words.segment(text)) {
    // Spaces and commas stay with the word before them.
    if (isWordLike || parts.length === 0) parts.push(segment);
    else parts[parts.length - 1] += segment;
  }
  const short = parts.flatMap((part) =>
    fits(part) ? part : Array.from(letters.segment(part), ({ segment }) => segment),
  );
  const rows = [""];
  for (const part of short) {
    if (fits(rows.at(-1) + part)) rows[rows.length - 1] += part;
    else rows.push(part);
  }
  return rows;
}
