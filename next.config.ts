import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first: the photos are about a third smaller than as WebP.
    formats: ["image/avif", "image/webp"],
    // 55 is for the darkened photo at the top of Home, where nobody can see the difference.
    qualities: [55, 75],
  },
  // Lets phones on the home network load the scripts of `next dev`. Not used in production.
  allowedDevOrigins: ["192.168.2.*"],
  // It has a part for each kind of computer, which can't go through the bundler.
  serverExternalPackages: ["@napi-rs/canvas"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
