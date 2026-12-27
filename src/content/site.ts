import { categories } from "./transport";

const name = "Trust Lane Transport";

export const site = {
  /** All pages and emails take the name from here. */
  name,
  /** Under the icon on a phone, where there is little room. */
  shortName: "Trust Lane",
  /** Without "https://". Customers can type it. */
  domain: "trustlanetransport.com",
  description: `${name} ships pets, reptiles, cars, cargo and parcels to every part of the world, by air, sea, road and rail.`,
  intro:
    "We ship animals, vehicles, cargo and parcels to every part of the world, by air, sea, road and rail.",
  copyright: `© 2026 ${name}. All rights reserved.`,
};

/** For the bars that phones draw around the website. The same as in `globals.css`. */
export const brandBlue = "#0b47cb";

/** Customers write here, and their replies to our emails go here too. */
export const supportEmail = "support@trustlanetransport.com";

/** The chat on the website, from the account at smartsupp.com. Every browser gets it, so it's no secret. */
export const smartsuppKey = "4a3f89d1391b04902c7db2e993361f6ef7286781";

/**
 * FILL IN before launch: your own profiles, such as
 * { network: "instagram", label: "Instagram", href: "https://www.instagram.com/…" }.
 */
export const socialLinks: {
  network: "instagram" | "facebook" | "x" | "linkedin" | "tiktok" | "youtube";
  label: string;
  href: string;
}[] = [];

export type NavLink = { label: string; href: string };

/** One link for each category. */
export const transportLinks: NavLink[] = categories.map(({ id, title }) => ({
  label: title,
  href: `/what-we-transport#${id}`,
}));

export const mainNav: (NavLink & { menu?: NavLink[] })[] = [
  { label: "About", href: "/about" },
  {
    label: "What we transport",
    href: "/what-we-transport",
    menu: [{ label: "Everything we transport", href: "/what-we-transport" }, ...transportLinks],
  },
  { label: "Services", href: "/services" },
  { label: "Location", href: "/locations" },
  { label: "Our Strength", href: "/#why-choose-us" },
  { label: "Customer Care", href: "/customer-care" },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  { heading: "What we transport", links: transportLinks },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Services", href: "/services" },
      { label: "Locations", href: "/locations" },
      { label: "Articles", href: "/articles" },
      { label: "Our partners", href: "/#partners" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Track a shipment", href: "/track" },
      { label: "Customer Care", href: "/customer-care" },
      { label: "What it costs", href: "/help/prices" },
      { label: "The papers you need", href: "/help/papers" },
      { label: "What can’t be sent", href: "/help/what-cannot-be-sent" },
      { label: "Customs duties", href: "/help/customs-duties" },
      { label: "Change a delivery", href: "/help/change-a-delivery" },
      { label: "Is this email from us?", href: "/help/fake-emails" },
    ],
  },
];

export const callToAction = {
  lines: ["Something to send?", "We know the way."],
  mobileLines: ["Something to send?", "We know the way."],
  button: { label: "Contact us", href: "/customer-care#contact" },
};
