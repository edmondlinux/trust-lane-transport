"use client";

import { type ReactNode, useRef, useState } from "react";
import { MdAdd, MdArrowDownward, MdArrowUpward, MdDeleteOutline } from "react-icons/md";
import { PinIcon } from "@/components/ui/icons";
import type { Hub, Typed } from "@/lib/admin/shipment-form";
import { cx } from "@/lib/cx";
import { type Method, methods } from "@/lib/shipments";
import { buttonLook } from "./button";
import { CheckField, SelectField, TextField, useFormState } from "./form";
import { PlaceFields } from "./PlaceFields";

const maxStops = 20;

/** The route from start to end, on the same line as everywhere else. Stops go in between. */
export function RouteFields({ start, addressLookup }: { start?: Typed; addressLookup: boolean }) {
  const { forget } = useFormState();
  const [stops, setStops] = useState<{ key: number; hub?: Hub }[]>(() =>
    (start?.via ?? []).map((hub, key) => ({ key, hub })),
  );
  const nextKey = useRef(stops.length);
  const add = useRef<HTMLButtonElement>(null);
  const change = (list: typeof stops) => {
    setStops(list);
    // The names of the fields change with their place in the list.
    forget("via.");
  };

  return (
    <ol>
      <Point mark="start">
        <End
          path="from"
          label="It starts at the sender’s address"
          start={start?.from}
          isElsewhere={Boolean(start?.from)}
          addressLookup={addressLookup}
        />
      </Point>
      {stops.map(({ key, hub }, index) => {
        const path = `via.${index}`;
        const number = index + 1;
        const move = (to: number) => {
          const list = [...stops];
          list.splice(to, 0, ...list.splice(index, 1));
          change(list);
        };
        return (
          <Point key={key} mark="stop">
            <fieldset className="min-w-0">
              <legend className="float-left mb-4 text-base/7 font-semibold">Stop {number}</legend>
              <div className="float-right -mr-2 flex">
                <IconButton
                  label={`Move stop ${number} up`}
                  disabled={index === 0}
                  onClick={() => move(index - 1)}
                >
                  <MdArrowUpward />
                </IconButton>
                <IconButton
                  label={`Move stop ${number} down`}
                  disabled={index === stops.length - 1}
                  onClick={() => move(index + 1)}
                >
                  <MdArrowDownward />
                </IconButton>
                <IconButton
                  label={`Remove stop ${number}`}
                  onClick={() => {
                    change(stops.filter((stop) => stop.key !== key));
                    add.current?.focus();
                  }}
                >
                  <MdDeleteOutline />
                </IconButton>
              </div>
              <div className="clear-both space-y-5">
                {hub?.id && (
                  <input type="hidden" name={`${path}.id`} value={JSON.stringify(hub.id)} />
                )}
                <PlaceFields
                  path={path}
                  start={hub}
                  kind="stop"
                  addressLookup={addressLookup}
                  autoFocus={!hub}
                />
                <div className="grid grid-cols-1 gap-x-4 gap-y-5 md:grid-cols-2">
                  <MethodField label="Gets there by" name={`${path}.method`} value={hub?.method} />
                  <TextField
                    label="Planned arrival"
                    name={`${path}.plannedArrival`}
                    type="date"
                    defaultValue={hub?.plannedArrival}
                  />
                </div>
              </div>
            </fieldset>
          </Point>
        );
      })}
      <Point>
        <button
          ref={add}
          type="button"
          aria-disabled={stops.length >= maxStops}
          onClick={() => {
            if (stops.length < maxStops) change([...stops, { key: nextKey.current++ }]);
          }}
          className={buttonLook("quiet", "aria-disabled:opacity-50")}
        >
          <MdAdd aria-hidden className="size-5" />
          Add a stop
        </button>
      </Point>
      <Point mark="end">
        <End
          path="to"
          label="It ends at the receiver’s address"
          start={start?.to}
          isElsewhere={Boolean(start?.to)}
          addressLookup={addressLookup}
        />
        <MethodField
          label="The last part travels by"
          name="lastMethod"
          value={start?.lastMethod}
          className="mt-4 md:max-w-80"
        />
      </Point>
    </ol>
  );
}

/** One place on the line. Without a mark, the line just passes by. */
function Point({ mark, children }: { mark?: "start" | "stop" | "end"; children: ReactNode }) {
  return (
    <li className="group relative pb-10 pl-10 last:pb-0 md:pl-13">
      <span
        aria-hidden
        className="absolute top-3.5 -bottom-3.5 left-2.5 -ml-[1.5px] border-l-3 border-dotted border-icon/45 group-last:hidden"
      />
      <span aria-hidden className="absolute top-0 left-0 grid h-7 w-5 place-items-center">
        {mark === "start" && <span className="size-3.5 rounded-full bg-brand" />}
        {mark === "stop" && (
          <span className="size-3.5 rounded-full border-3 border-icon/70 bg-white" />
        )}
        {mark === "end" && <PinIcon className="w-5 bg-white text-brand" />}
      </span>
      {children}
    </li>
  );
}

function End({
  path,
  label,
  start,
  isElsewhere,
  addressLookup,
}: {
  path: "from" | "to";
  label: string;
  start?: Typed["from"];
  isElsewhere: boolean;
  addressLookup: boolean;
}) {
  const [usual, setUsual] = useState(!isElsewhere);
  return (
    <>
      <CheckField
        label={label}
        checked={usual}
        onChange={(event) => setUsual(event.target.checked)}
      />
      {!usual && (
        <div className="mt-4">
          <PlaceFields path={path} start={start} kind="end" addressLookup={addressLookup} />
        </div>
      )}
    </>
  );
}

function MethodField({
  label,
  name,
  value,
  className,
}: {
  label: string;
  name: string;
  value?: Method;
  className?: string;
}) {
  return (
    <SelectField label={label} name={name} defaultValue={value ?? ""} className={className}>
      <option value="">Same as the shipment type</option>
      {Object.entries(methods).map(([key, text]) => (
        <option key={key} value={key}>
          {text}
        </option>
      ))}
    </SelectField>
  );
}

function IconButton({
  label,
  disabled = false,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      // Stays reachable, so the keyboard doesn't lose its place after moving a stop.
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
      className={cx(
        "-mt-1.5 grid size-10 place-items-center rounded-control text-xl text-icon transition-colors",
        disabled ? "cursor-default opacity-35" : "hover:bg-control hover:text-ink",
      )}
    >
      {children}
    </button>
  );
}
