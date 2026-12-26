"use client";

import { useRef } from "react";
import { type Address, areaOf, streetAddress } from "@/lib/admin/addresses";
import { api } from "@/lib/admin/api";
import type { LngLat } from "@/lib/shipments";
import { SuggestField } from "./SuggestField";

/** Suggests street addresses from Photon. */
export function AddressField({
  near,
  onPick,
  ...field
}: {
  name: string;
  help?: string;
  className?: string;
  value: string;
  /** Addresses around here come first. */
  near?: LngLat;
  onType: (text: string) => void;
  /** Also gets what belongs into this field: the street with the house number somebody typed. */
  onPick: (address: Address, text: string) => void;
}) {
  /** The address that was saved or chosen. It needs no suggestions until somebody changes it. */
  const settled = useRef(field.value);
  /** It can have a flat after it: "10 Main Street, Flat 5". */
  const isSettled = (text: string) =>
    settled.current !== "" &&
    text.startsWith(settled.current) &&
    !/^[\p{L}\p{N}]/u.test(text.slice(settled.current.length));

  return (
    <SuggestField<Address>
      {...field}
      onType={(text) => {
        // Somebody who starts over can type the same address, and choose another postal code.
        if (!isSettled(text)) settled.current = "";
        field.onType(text);
      }}
      label="Street address"
      maxLength={300}
      nouns={["address", "addresses"]}
      canSearch={(text) => (text.match(/\p{L}/gu) ?? []).length > 2 && !isSettled(text)}
      search={async (text, signal) => {
        const query = new URLSearchParams({ q: text });
        if (near) query.set("near", near.join());
        const { items } = await api<{ items: Address[] }>(
          "GET",
          `/addresses?${query}`,
          undefined,
          signal,
        );
        return items;
      }}
      // Photon's server is free for everybody, so this doesn't ask at every letter.
      pause={300}
      lines={(address) => [streetAddress(address, field.value), areaOf(address)]}
      nothingFound="No match. You can type the address yourself."
      credit={
        <>
          ©{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            // Going there with the Tab key would close the list.
            tabIndex={-1}
            className="underline underline-offset-4"
          >
            OpenStreetMap
          </a>{" "}
          contributors
        </>
      }
      onPick={(address) => {
        const text = streetAddress(address, field.value);
        // With a house number, there can still be something more exact than the street.
        settled.current = address.match === "street" && !/\d/.test(text) ? "" : text;
        onPick(address, text);
      }}
    />
  );
}
