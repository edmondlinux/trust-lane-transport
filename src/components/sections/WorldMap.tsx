import Image from "next/image";
import { PinIcon } from "@/components/ui/icons";
import { mapDots, mapPins, worldMap } from "@/content/global-map";
import { MapDeliveries } from "./MapDeliveries";

/**
 * Dotted world map with the design's pins, and deliveries travelling between
 * them. `first` is for a map at the top of a page, which loads at once.
 */
export function WorldMap({ first }: { first?: boolean }) {
  const { src, width, height } = worldMap;
  const at = (x: number, y: number) => ({
    left: `${(x / width) * 100}%`,
    top: `${(y / height) * 100}%`,
  });

  return (
    <div
      role="img"
      aria-label={`World map with pins on ${mapPins.map((pin) => pin.region).join(", ")}, and delivery routes between continents`}
    >
      <div className="relative">
        <Image
          src={src}
          alt=""
          width={width}
          height={height}
          loading={first ? "eager" : "lazy"}
          className="w-full opacity-40"
        />
        {mapDots.map(([x, y]) => (
          <span key={`${x}-${y}`} style={at(x, y)} className="absolute -translate-1/2">
            <span
              data-dot={`${x}-${y}`}
              className="block size-[3px] rounded-full bg-white md:size-1.5 xl:size-2"
            />
          </span>
        ))}
        {mapPins.map(({ region, x, y }) => (
          <span
            key={region}
            style={at(x, y)}
            className="absolute w-3 -translate-x-1/2 -translate-y-full md:w-6 xl:w-8"
          >
            <PinIcon data-pin={`${x}-${y}`} className="block w-full" />
          </span>
        ))}
        <MapDeliveries />
      </div>
    </div>
  );
}
