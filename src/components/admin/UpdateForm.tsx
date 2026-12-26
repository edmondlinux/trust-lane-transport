"use client";

import { useRouter } from "next/navigation";
import { startTransition, useLayoutEffect, useState } from "react";
import { MdCheck } from "react-icons/md";
import { api, ApiProblem } from "@/lib/admin/api";
import { readFields } from "@/lib/admin/fields";
import { readCoordinates } from "@/lib/admin/places";
import type { StaffShipment } from "@/lib/admin/types";
import { effectOf, nextStep, recordedTime, updateChoices } from "@/lib/admin/updates";
import type { LngLat } from "@/lib/shipments";
import { CityField } from "./CityField";
import {
  ActionForm,
  CheckField,
  FormFailure,
  SaveButton,
  SelectField,
  TextArea,
  TextField,
} from "./form";

type Props = { shipment: StaffShipment; emailReady: boolean };
type Typed = {
  note?: string;
  occurredAt?: string;
  notify?: boolean;
  public?: boolean;
  eta?: string;
  coordinates?: LngLat;
  label?: string;
  at?: string;
};

/** Sends one update to the part of the API it belongs to. */
function send({ id, eta: oldEta }: StaffShipment, choice: string, typed: Typed) {
  const [type, value] = choice.split(":");
  const { note, occurredAt, notify = false, coordinates, label, at, eta } = typed;
  const record = (event: object) =>
    api("POST", `/shipments/${id}/events`, { note, occurredAt, notify, ...event });

  if (type === "status") return record({ type, status: value });
  if (type === "note") return record({ type, public: typed.public });
  if (type === "eta") {
    if (eta === oldEta?.slice(0, 10)) {
      const text = eta ? "This is already the arrival date." : "There is no arrival date yet.";
      throw new ApiProblem("Check the marked field.", 400, { eta: text });
    }
    return api("PATCH", `/shipments/${id}`, { eta: eta ?? null, notify });
  }
  if (type === "position") {
    if (!coordinates) {
      const place = "Pick a city from the list, or enter coordinates such as 1.29, 103.85.";
      throw new ApiProblem("Check the marked field.", 400, { place });
    }
    return api("POST", `/shipments/${id}/location`, { coordinates, label, at });
  }
  return record({ type, stopId: value });
}

/** One form for everything that can happen to a shipment. It suggests the next step. */
export function UpdateForm(props: Props) {
  // Starts empty on every visit, but keeps what was typed when somebody goes back.
  const { bfcacheId } = useRouter();
  return <Update key={bfcacheId} {...props} />;
}

function Update({ shipment, emailReady }: Props) {
  const router = useRouter();
  const [picked, setPicked] = useState<string>();
  /** Goes up with every saved update, which empties the fields. */
  const [round, setRound] = useState(0);
  const [saved, setSaved] = useState("");
  const choice = picked ?? nextStep(shipment);
  const [type] = choice.split(":");

  useLayoutEffect(() => () => setSaved(""), []);

  async function save(form: HTMLFormElement) {
    const typed = readFields<Typed>(form);
    setSaved("");
    await send(shipment, choice, typed);
    const hidden = type === "note" && !typed.public;
    // All at once with the refreshed page. The old step could be saved twice before that.
    startTransition(() => {
      setSaved(
        hidden ? "Saved. Only staff can see it." : "Saved. The customer’s page shows it now.",
      );
      setPicked(undefined);
      setRound(round + 1);
      router.refresh();
    });
  }

  return (
    <ActionForm
      onSave={save}
      aria-labelledby="update-heading"
      // From here on, news about the shipment must not change the choice any more.
      onFocus={() => setPicked(choice)}
      className="space-y-5"
    >
      <SelectField
        label="What happened?"
        name="choice"
        value={choice}
        onChange={(event) => setPicked(event.target.value)}
        help={effectOf(shipment, choice)}
      >
        {updateChoices(shipment).map(({ label, choices }) => (
          <optgroup key={label} label={label}>
            {choices.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectField>

      {type === "position" ? (
        <PositionFields key={round} />
      ) : type === "eta" ? (
        <div key={round} className="space-y-5">
          <TextField
            label="Arrival date"
            name="eta"
            type="date"
            defaultValue={shipment.eta?.slice(0, 10)}
            help="Leave it empty when nobody knows yet."
            className="md:max-w-64"
          />
          <EmailCheck shipment={shipment} emailReady={emailReady} />
        </div>
      ) : type === "note" ? (
        <NoteFields key={round} shipment={shipment} emailReady={emailReady} />
      ) : (
        <div key={round} className="space-y-5">
          <WhenField
            key={choice}
            name="occurredAt"
            recorded={recordedTime(shipment, choice)}
          />
          <TextArea label="Note for customers" name="note" rows={2} maxLength={1000} />
          <EmailCheck shipment={shipment} emailReady={emailReady} />
        </div>
      )}

      <FormFailure />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <SaveButton busyLabel="Saving…">Save update</SaveButton>
        <p role="status" className="flex items-center gap-1.5 text-sm/6 font-medium text-brand">
          {saved && <MdCheck aria-hidden className="size-5" />}
          {saved}
        </p>
      </div>
    </ActionForm>
  );
}

/** "2026-12-25T14:55" in the visitor's own time zone, as the browser's time field wants it. */
const localInput = (iso: string) => {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

/** Now, unless somebody changes it. A time that was recorded before stays the same. */
function WhenField({ name, recorded }: { name: string; recorded?: string }) {
  const [start, setStart] = useState(recorded);
  if (!start) {
    return (
      <div className="text-sm/6">
        <p className="font-medium">When</p>
        <p className="flex gap-4 text-base/6">
          Now
          <button
            type="button"
            onClick={() => setStart(new Date().toISOString())}
            className="text-sm/6 font-medium text-brand underline underline-offset-4 hover:text-brand-dark"
          >
            Choose another time
          </button>
        </p>
      </div>
    );
  }
  return (
    <TextField
      label="When"
      name={name}
      type="datetime-local"
      defaultValue={localInput(start)}
      data-iso={recorded}
      autoFocus={!recorded}
      missing="Enter a date and time."
      help="In your own time zone."
      className="md:max-w-64"
    />
  );
}

function EmailCheck({
  shipment: { notifications },
  emailReady,
  defaultChecked = true,
}: Props & { defaultChecked?: boolean }) {
  const { shipper, receiver } = notifications;
  if (!shipper && !receiver) {
    return <p className="text-sm/6 text-body">Emails are turned off for this shipment.</p>;
  }
  const people = shipper && receiver ? "sender and receiver" : shipper ? "sender" : "receiver";
  return (
    <CheckField
      name="notify"
      label={`Email the ${people}`}
      defaultChecked={defaultChecked}
      help={!emailReady && "Email isn’t set up yet, so it is saved but not sent."}
    />
  );
}

function NoteFields(props: Props) {
  const [isPublic, setPublic] = useState(false);
  return (
    <div className="space-y-5">
      <TextArea label="Note" name="note" missing="Write the note first." maxLength={1000} />
      <div className="space-y-2">
        <CheckField
          name="public"
          label="Show it to customers"
          checked={isPublic}
          onChange={(event) => setPublic(event.target.checked)}
        />
        {isPublic && <EmailCheck {...props} defaultChecked={false} />}
      </div>
    </div>
  );
}

function PositionFields() {
  const [place, setPlace] = useState("");
  const [label, setLabel] = useState("");
  const [city, setCity] = useState<LngLat>();
  const coordinates = city ?? readCoordinates(place);
  return (
    <div className="space-y-5">
      <CityField
        label="Where is it now?"
        name="place"
        missing="Enter a city or coordinates."
        help="A city, or coordinates copied from a map, such as 1.29, 103.85."
        value={place}
        onType={(text) => {
          setPlace(text);
          setCity(undefined);
        }}
        onPick={(found) => {
          setPlace(`${found.city}, ${found.country}`);
          setLabel(`${found.city}, ${found.country}`);
          setCity(found.coordinates);
        }}
      />
      {coordinates && (
        <input type="hidden" name="coordinates" value={JSON.stringify(coordinates)} />
      )}
      <TextField
        label="What customers read"
        name="label"
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        maxLength={200}
        help="For example Strait of Malacca. Without it, they only see the time."
      />
      <WhenField name="at" />
    </div>
  );
}
