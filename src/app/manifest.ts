import type { MetadataRoute } from "next";
import { brandBlue, site } from "@/content/site";

/** What phones and computers need to install the website as an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    lang: "en",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: brandBlue,
    theme_color: brandBlue,
    icons: [
      { src: "/icons/app-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/app-512.png", sizes: "512x512", type: "image/png" },
      // Android cuts this one into the shape of the other icons.
      { src: "/icons/app-cut-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // For who presses the icon for longer.
    shortcuts: [
      { name: "Track a shipment", url: "/track" },
      { name: "Customer Care", url: "/customer-care" },
    ],
  };
}
