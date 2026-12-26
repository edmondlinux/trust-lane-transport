"use client";

import dynamic from "next/dynamic";

/** Mapbox is large and needs a browser, so it only loads when there is a map to show. */
export const LiveMapLoader = dynamic(() => import("./LiveMap"), { ssr: false });
