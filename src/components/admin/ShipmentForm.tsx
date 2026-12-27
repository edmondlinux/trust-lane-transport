"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, startTransition, useId, useState } from "react";
import { PinIcon } from "@/components/ui/icons";
import { api, ApiProblem } from "@/lib/admin/api";
import { readFields } from "@/lib/admin/fields";
import { changesIn, toInput, toTyped, type Typed } from "@/lib/admin/shipment-form";
import type { StaffShipment } from "@/lib/admin/types";
import { methods, packageGroups, packageTypes } from "@/lib/shipments";
import { makeTrackingNumber } from "@/lib/tracking/numbers";
import { sizeUnits, weightUnits } from "@/lib/units";
import { buttonLook } from "./button";
import { CopyNumber } from "./CopyNumber";
import {
  ActionForm,
  CheckField,
  FormFailure,
  SaveButton,
  SelectField,
  TextArea,
  TextField,
} from "./form";
import { PlaceFields } from "./PlaceFields";
import { RouteFields } from "./RouteFields";

type Props = {
  /** The shipment to edit. Without it, this makes a new one. */
  shipment?: StaffShipment;
  /** The tracking number for a new shipment. Later ones are made here. */
  firstNumber?: string;
  /** Which optional services have their keys. */
  ready: { email: boolean; addressLookup: boolean };
};

/** The API wants all three sizes. Its own message about that isn't helpful. */
function checkSize({ details }: Typed) {
  const { size } = details;
  const missing = size && (["length", "width", "height"] as const).find((side) => !size[side]);
  if (!missing) return;
  throw new ApiProblem("Check the marked fields.", 400, {
    [`details.size.${missing}`]: "Enter all three sizes, or none.",
  });
}

export function ShipmentForm(props: Props) {
  const { bfcacheId } = useRouter();
  /** Goes up after saving, so nobody finds a filled-in form that was already sent. */
  const [round, setRound] = useState(0);
  // An edit starts from the newest data on every visit. Going back keeps what was typed.
  const visit = props.shipment ? `${bfcacheId} ${props.shipment.updatedAt}` : "new";
  const [number, setNumber] = useState(props.firstNumber);
  const renew = () => setNumber(makeTrackingNumber());
  return (
    <Fields
      key={`${visit} ${round}`}
      {...props}
      number={number}
      onDone={() => {
        setRound(round + 1);
        renew();
      }}
      onTaken={renew}
    />
  );
}

function Fields({
  shipment,
  number,
  ready,
  onDone,
  onTaken,
}: Props & { number?: string; onDone: () => void; onTaken: () => void }) {
  const router = useRouter();
  const [start] = useState(() => shipment && toTyped(shipment));

  async function save(form: HTMLFormElement) {
    const typed = readFields<Typed>(form);
    checkSize(typed);
    const input = toInput(typed);
    let next: string;
    if (!shipment || !start) {
      const created = await api<{ shipment: StaffShipment }>("POST", "/shipments", {
        ...input,
        trackingNumber: number,
      }).catch((error) => {
        if (!(error instanceof ApiProblem) || error.status !== 409) throw error;
        // Most likely it was saved before, but the answer got lost on the way.
        onTaken();
        throw new ApiProblem(
          `${number} was already used, so this shipment may be saved already. Look in your list first. If it isn’t there, create it again with the new number above.`,
          409,
        );
      });
      next = `/admin/shipments/${created.shipment.id}?notice=created`;
    } else {
      const path = `/shipments/${shipment.id}`;
      const changes = changesIn(toInput(start), input);
      const changed = Object.keys(changes).length > 0;
      if (changed) await api("PATCH", path, { ...changes, notify: typed.notify ?? false });
      next = `/admin${path}${changed ? "?notice=changed" : ""}`;
    }
    // The form stays busy until the next page is there. The browser's back button skips it.
    startTransition(() => {
      router.replace(next);
      onDone();
    });
  }

  return (
    <ActionForm onSave={save} aria-label={shipment ? "Edit shipment" : "New shipment"}>
      {number && (
        <Section title="Tracking number" text="It works as soon as the shipment is created.">
          <CopyNumber number={number} look="quiet" />
        </Section>
      )}

      <Section title="People" text="They can follow the shipment, and get emails about it.">
        <div className="grid gap-x-7.5 gap-y-12 lg:grid-cols-2">
          <PersonFields
            who="shipper"
            title="Sender"
            mark={<span className="size-3.5 rounded-full bg-brand" />}
            start={start?.shipper}
            addressLookup={ready.addressLookup}
          />
          <PersonFields
            who="receiver"
            title="Receiver"
            mark={<PinIcon className="w-5 text-brand" />}
            start={start?.receiver}
            addressLookup={ready.addressLookup}
          />
        </div>
      </Section>

      <Section
        title="Package"
        text="Customers see all of this on the tracking page, except the instructions."
      >
        <PackageFields start={start?.details} />
      </Section>

      <Section title="Route" text="Customers follow the shipment along these places.">
        <SelectField
          label="Shipment type"
          name="method"
          defaultValue={start?.method ?? "air"}
          className="mb-10 md:max-w-80"
        >
          {Object.entries(methods).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </SelectField>
        <RouteFields start={start} addressLookup={ready.addressLookup} />
      </Section>

      <Section title="Arrival and emails">
        <ArrivalFields start={start} emailReady={ready.email} />
      </Section>

      <div className="grid-page border-t border-line pt-8">
        <div className="col-span-12 xl:col-span-9 xl:col-start-4">
          <FormFailure className="mb-5" />
          <div className="flex flex-wrap gap-3">
            <SaveButton busyLabel={shipment ? "Saving…" : "Creating…"}>
              {shipment ? "Save changes" : "Create shipment"}
            </SaveButton>
            <Link
              href={shipment ? `/admin/shipments/${shipment.id}` : "/admin"}
              className={buttonLook("quiet")}
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </ActionForm>
  );
}

/** A part of the form, with its name on the left on big screens. */
function Section({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="grid-page gap-y-8 border-t border-line pt-8 pb-14 first:border-t-0 first:pt-0"
    >
      <div className="col-span-12 xl:col-span-3">
        <h2 id={id} className="type-title">
          {title}
        </h2>
        {text && <p className="mt-1 max-w-md text-sm/6 text-body xl:mt-2 xl:pr-4">{text}</p>}
      </div>
      <div className="col-span-12 xl:col-span-9">{children}</div>
    </section>
  );
}

function PersonFields({
  who,
  title,
  mark,
  start,
  addressLookup,
}: {
  who: "shipper" | "receiver";
  title: string;
  mark: ReactNode;
  start?: Typed["shipper"];
  addressLookup: boolean;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-5 flex items-center gap-2.5 text-lg/7 font-semibold">
        <span aria-hidden className="grid w-5 shrink-0 place-items-center">
          {mark}
        </span>
        {title}
      </legend>
      <div className="space-y-5">
        <TextField
          label="Name"
          name={`${who}.name`}
          defaultValue={start?.name}
          maxLength={120}
          missing="Enter a name."
        />
        <TextField
          label="Company"
          name={`${who}.company`}
          defaultValue={start?.company}
          maxLength={120}
        />
        <TextField
          label="Email"
          name={`${who}.email`}
          type="email"
          defaultValue={start?.email}
          maxLength={254}
          autoCapitalize="none"
          spellCheck={false}
          missing="Enter an email address."
        />
        <TextField
          label="Phone"
          name={`${who}.phone`}
          type="tel"
          defaultValue={start?.phone}
          maxLength={40}
        />
        <PlaceFields path={who} start={start} kind="person" addressLookup={addressLookup} />
      </div>
    </fieldset>
  );
}

const currencies = ["USD", "EUR", "GBP", "AUD", "SGD", "JPY", "CNY", "MYR", "AED", "IDR"];

function PackageFields({ start }: { start?: Typed["details"] }) {
  const currency = start?.declaredValue?.currency ?? "USD";
  return (
    <div className="space-y-5">
      <div className="grid gap-x-4 gap-y-5 md:grid-cols-2">
        <SelectField
          label="Package type"
          name="details.packageType"
          defaultValue={start?.packageType ?? ""}
          missing="Choose a package type."
        >
          <option value="">Choose a type</option>
          {Object.entries(packageGroups).map(([group, types]) => (
            <optgroup key={group} label={group}>
              {Object.entries(types).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="other">{packageTypes.other}</option>
        </SelectField>
        <TextField
          label="Pieces / quantity"
          name="details.pieces"
          type="number"
          min={1}
          max={100_000}
          step={1}
          defaultValue={start?.pieces ?? 1}
          missing="Enter how many."
        />
      </div>
      <TextArea
        label="Package description / What’s in it"
        name="details.description"
        defaultValue={start?.description}
        rows={2}
        maxLength={500}
        missing="Describe the package."
      />
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
        <TextField
          label="Weight"
          name="details.weight"
          type="number"
          min={0.001}
          max={100_000_000}
          step="any"
          defaultValue={start?.weight}
          missing="Enter the weight."
        />
        <SelectField
          label="Weight unit"
          name="details.weightUnit"
          defaultValue={start?.weightUnit ?? "kg"}
        >
          {Object.entries(weightUnits).map(([unit, { name }]) => (
            <option key={unit} value={unit}>
              {name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Value / price"
          name="details.declaredValue.amount"
          type="number"
          min={0}
          step="any"
          defaultValue={start?.declaredValue?.amount}
        />
        <SelectField
          label="Currency"
          name="details.declaredValue.currency"
          defaultValue={currency}
        >
          {[...new Set([currency, ...currencies])].map((code) => (
            <option key={code}>{code}</option>
          ))}
        </SelectField>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
        {(["length", "width", "height"] as const).map((side) => (
          <TextField
            key={side}
            label={{ length: "Length", width: "Width", height: "Height" }[side]}
            name={`details.size.${side}`}
            type="number"
            min={0.001}
            step="any"
            defaultValue={start?.size?.[side]}
          />
        ))}
        <SelectField
          label="Size unit"
          name="details.sizeUnit"
          defaultValue={start?.sizeUnit ?? "cm"}
        >
          {Object.entries(sizeUnits).map(([unit, { name }]) => (
            <option key={unit} value={unit}>
              {name}
            </option>
          ))}
        </SelectField>
      </div>
      <TextArea
        label="Instructions"
        name="details.instructions"
        defaultValue={start?.instructions}
        rows={2}
        maxLength={1000}
        help="For staff and couriers, such as Keep upright. They are also on the label."
      />
    </div>
  );
}

function ArrivalFields({ start, emailReady }: { start?: Typed; emailReady: boolean }) {
  const [eta, setEta] = useState(start?.eta ?? "");
  const [people, setPeople] = useState(start?.notifications ?? { shipper: true, receiver: true });
  const anyone = people.shipper || people.receiver;
  const isNewDate = start && eta && eta !== start.eta;
  return (
    <div className="space-y-6">
      <TextField
        label="Arrival date"
        name="eta"
        type="date"
        value={eta}
        onChange={(event) => setEta(event.target.value)}
        help="Leave it empty when nobody knows yet."
        className="md:max-w-80"
      />
      <fieldset>
        <legend className="mb-1.5 text-sm/6 font-medium">Send emails about updates to</legend>
        <div className="flex flex-wrap gap-x-8">
          <CheckField
            name="notifications.shipper"
            label="The sender"
            checked={people.shipper}
            onChange={(event) => setPeople({ ...people, shipper: event.target.checked })}
          />
          <CheckField
            name="notifications.receiver"
            label="The receiver"
            checked={people.receiver}
            onChange={(event) => setPeople({ ...people, receiver: event.target.checked })}
          />
        </div>
        {anyone && !emailReady && (
          <p className="mt-1 text-sm/5 text-body">
            Email isn’t set up yet, so emails are saved but not sent.
          </p>
        )}
      </fieldset>
      {anyone && (!start || isNewDate) && (
        <CheckField
          name="notify"
          label={start ? "Email them the new arrival date" : "Email them now that it’s created"}
          defaultChecked
        />
      )}
    </div>
  );
}
