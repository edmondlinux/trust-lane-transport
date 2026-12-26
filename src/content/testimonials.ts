import type { BrandId } from "@/components/sections/BrandLogos";

export type Testimonial = {
  brand: BrandId;
  name: string;
  quote: string;
  author: string;
  role: string;
};

/**
 * REPLACE BEFORE LAUNCH. The Amazon quote is sample text from the design, and the
 * other three are placeholders. All four companies' names and logos are trademarks.
 */
export const testimonials: Testimonial[] = [
  {
    brand: "amazon",
    name: "Amazon",
    quote:
      "Designspace has consistently delivered above and beyond my expectations! Brilliant design work, incredible response time and a really friendly team",
    author: "Alan Dennis",
    role: "CEO of Amazon",
  },
  {
    brand: "creative-market",
    name: "Creative Market",
    quote:
      "Placeholder quote. Put a real, approved customer quote from Creative Market here before the site goes live.",
    author: "Customer name",
    role: "Job title at Creative Market",
  },
  {
    brand: "airbnb",
    name: "Airbnb",
    quote:
      "Placeholder quote. Put a real, approved customer quote from Airbnb here before the site goes live.",
    author: "Customer name",
    role: "Job title at Airbnb",
  },
  {
    brand: "shopify",
    name: "Shopify",
    quote:
      "Placeholder quote. Put a real, approved customer quote from Shopify here before the site goes live.",
    author: "Customer name",
    role: "Job title at Shopify",
  },
];
