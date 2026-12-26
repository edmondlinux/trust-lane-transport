import type { NavLink } from "./site";

/** Longer texts, such as articles, help pages and services, are made of these. */
export type TextBlock =
  | string
  | { list: string[] }
  | { steps: string[] }
  | { rows: [term: string, text: string][] };

export type TextSection = {
  title: string;
  blocks: TextBlock[];
  links?: NavLink[];
};
