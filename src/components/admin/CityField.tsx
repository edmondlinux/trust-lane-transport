"use client";

import { api } from "@/lib/admin/api";
import { cityCountry, cityName } from "@/lib/admin/places";
import type { City } from "@/server/cities";
import { SuggestField } from "./SuggestField";

/** Suggests cities from our own list. */
export function CityField(props: {
  label: string;
  name: string;
  missing: string;
  help?: string;
  className?: string;
  value: string;
  onType: (text: string) => void;
  onPick: (city: City) => void;
}) {
  return (
    <SuggestField<City>
      {...props}
      maxLength={100}
      nouns={["city", "cities"]}
      canSearch={(text) => text.trim().length > 1}
      search={async (text, signal) => {
        const query = encodeURIComponent(text);
        const { items } = await api<{ items: City[] }>("GET", `/places?q=${query}`, undefined, signal);
        return items;
      }}
      pause={150}
      lines={(city) => [cityName(city), cityCountry(city)]}
      startsAtFirst
    />
  );
}
