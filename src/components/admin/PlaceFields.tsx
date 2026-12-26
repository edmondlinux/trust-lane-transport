"use client";

import { useState } from "react";
import type { Address } from "@/lib/admin/addresses";
import type { LngLat } from "@/lib/shipments";
import { AddressField } from "./AddressField";
import { CityField } from "./CityField";
import { TextField, useFormState } from "./form";

type Place = {
  name?: string;
  address?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
  coordinates?: LngLat;
};

/**
 * An address. Picking a street address fills in all of it, and picking a city its country.
 * Both also know the place on the map.
 * `path` is what the names of the fields start with, such as "shipper".
 */
export function PlaceFields({
  path,
  start,
  kind,
  addressLookup,
  autoFocus,
}: {
  path: string;
  start?: Place;
  /**
   * A person's address has a region and postal code. The others have a name, but
   * customers can only read it for the stops in between.
   */
  kind: "person" | "stop" | "end";
  /** The server finds street addresses by itself, which is more exact than the city. */
  addressLookup: boolean;
  autoFocus?: boolean;
}) {
  const { forget } = useFormState();
  const [city, setCity] = useState(start?.city ?? "");
  const [region, setRegion] = useState(start?.region ?? "");
  const [postalCode, setPostalCode] = useState(start?.postalCode ?? "");
  const [country, setCountry] = useState(start?.country ?? "");
  const [address, setAddress] = useState(start?.address ?? "");
  const [coordinates, setCoordinates] = useState(start?.coordinates);
  /** Only the street was found, and not the house. */
  const [isUnsure, setIsUnsure] = useState(false);
  const isPerson = kind === "person";
  // Two fields fit side by side in a person's column, but not in a stop on phones.
  const half = isPerson ? undefined : "max-md:col-span-2";

  function fillIn(found: Address, text: string) {
    setAddress(text);
    setCity(found.city ?? "");
    setRegion(found.region ?? "");
    setPostalCode(found.postalCode ?? "");
    setCountry(found.country);
    setCoordinates(found.coordinates);
    setIsUnsure(found.match === "street");
    for (const part of ["city", "region", "postalCode", "country"]) forget(`${path}.${part}`);
  }

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-5">
      {!isPerson && (
        <TextField
          label="Name of the place"
          name={`${path}.name`}
          defaultValue={start?.name}
          maxLength={120}
          autoFocus={autoFocus}
          help={
            kind === "stop"
              ? "Such as Changi Hub. Customers see it."
              : "Such as a warehouse. Customers only see the city."
          }
          className={half}
        />
      )}
      <AddressField
        name={`${path}.address`}
        value={address}
        near={coordinates}
        help={
          isPerson && isUnsure
            ? "Only the street was found. Check the house number and the postal code."
            : "Start typing and choose the address. The rest fills in by itself."
        }
        onType={(text) => {
          setAddress(text);
          setIsUnsure(false);
          if (addressLookup) setCoordinates(undefined);
        }}
        onPick={fillIn}
        className={half ?? "col-span-2"}
      />
      <CityField
        label="City"
        name={`${path}.city`}
        missing="Enter a city."
        value={city}
        onType={(text) => {
          setCity(text);
          setCoordinates(undefined);
        }}
        onPick={(picked) => {
          setCity(picked.city);
          setCountry(picked.country);
          forget(`${path}.country`);
          setRegion(picked.state ?? "");
          setCoordinates(addressLookup && address.trim() ? undefined : picked.coordinates);
        }}
        className={half}
      />
      {isPerson && (
        <>
          <TextField
            label="State / region"
            name={`${path}.region`}
            value={region}
            maxLength={100}
            onChange={(event) => setRegion(event.target.value)}
          />
          <TextField
            label="Postal code"
            name={`${path}.postalCode`}
            value={postalCode}
            maxLength={20}
            onChange={(event) => setPostalCode(event.target.value)}
          />
        </>
      )}
      <TextField
        label="Country"
        name={`${path}.country`}
        missing="Enter a country."
        value={country}
        maxLength={100}
        onChange={(event) => {
          setCountry(event.target.value);
          setCoordinates(undefined);
        }}
        className={half}
      />
      {coordinates && (
        <input type="hidden" name={`${path}.coordinates`} value={JSON.stringify(coordinates)} />
      )}
    </div>
  );
}
