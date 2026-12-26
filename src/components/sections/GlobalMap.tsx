import { Lines } from "@/components/ui/Lines";
import { regions } from "@/content/global-map";
import { WorldMap } from "./WorldMap";

/** Blue band with the dotted world map. */
export function GlobalMap() {
  return (
    <section id="global-map" aria-labelledby="map-heading" className="on-dark bg-brand">
      <div className="shell pt-24 pb-25 xl:pt-29 xl:pb-30">
        <div className="max-md:text-center">
          <h2 id="map-heading" data-reveal className="type-h2">
            <Lines
              lines={["We deliver", "all over the world"]}
              mobileLines={["We deliver", "all over the world"]}
            />
          </h2>
        </div>
        <div className="mt-12 xl:mt-15.5">
          <WorldMap />
        </div>
        <ul className="mt-11 grid gap-x-7.5 gap-y-10 max-md:text-center md:grid-cols-2 xl:mt-16 xl:grid-cols-4">
          {regions.map(({ name, text }) => (
            <li key={name} data-reveal className="border-t border-white/25 pt-4.5">
              <h3 className="text-lg/7 font-semibold">{name}</h3>
              <p className="mt-1 text-sm/6 text-white/85 max-md:mx-auto max-md:max-w-[262px]">
                {text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
