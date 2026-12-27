import type { BrandId } from "@/components/sections/BrandLogos";

export const partners: {
  title: string;
  text: string;
  link: { label: string; href: string };
  /** Their logos are in `src/components/sections/BrandLogos.tsx`. */
  list: { brand: BrandId; name: string }[];
} = {
  title: "Our partners",
  text: "We work with Amazon, Creative Market, Airbnb and Shopify.",
  link: { label: "Work with us", href: "/customer-care#contact" },
  list: [
    { brand: "amazon", name: "Amazon" },
    { brand: "creative-market", name: "Creative Market" },
    { brand: "airbnb", name: "Airbnb" },
    { brand: "shopify", name: "Shopify" },
  ],
};
