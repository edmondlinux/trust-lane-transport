import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { OfflineHelper } from "@/components/site/OfflineHelper";
import { brandBlue, site } from "@/content/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  // The name under the icon on an iPhone.
  appleWebApp: { title: site.shortName },
  // Shared links also show the picture `opengraph-image.jpg`. The tracking page has its own.
  openGraph: { siteName: site.name, type: "website" },
};

export const viewport: Viewport = { themeColor: brandBlue };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body className="font-sans">
        <a
          href="#main"
          className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-brand px-5 py-3 text-sm font-semibold text-white focus:translate-y-0"
        >
          Skip to content
        </a>
        {children}
        <OfflineHelper />
      </body>
    </html>
  );
}
