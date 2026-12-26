import { type ReactNode, useId } from "react";
import { PinIcon } from "@/components/ui/icons";
import type { Tracking } from "@/lib/shipments";
import { type Address, addressLines } from "@/lib/tracking/places";

type PartyDetails = Address & {
  name: string;
  company?: string | null;
  email: ReactNode;
  phone?: ReactNode;
};

/**
 * Who sent the shipment and who gets it, marked with the same dot and pin as the
 * two ends of the route on the map. Customers get phone and email partly hidden.
 */
export function Parties({ shipper, receiver }: Pick<Tracking, "shipper" | "receiver">) {
  return (
    <div className="grid gap-x-7.5 gap-y-12 md:grid-cols-2">
      <Party role="sender" party={shipper} />
      <Party role="receiver" party={receiver} />
    </div>
  );
}

const roles = {
  sender: { title: "Sender", mark: <span className="size-3.5 rounded-full bg-brand" /> },
  receiver: { title: "Receiver", mark: <PinIcon className="w-5 text-brand" /> },
};

export function Party({
  role,
  party: { name, company, email, phone, ...address },
}: {
  role: keyof typeof roles;
  party: PartyDetails;
}) {
  const id = useId();
  const { title, mark } = roles[role];
  return (
    <section aria-labelledby={id} className="wrap-anywhere">
      <h2 id={id} className="flex items-center gap-2.5 type-title">
        <span aria-hidden className="grid w-5 shrink-0 place-items-center">
          {mark}
        </span>
        {title}
      </h2>
      <p className="mt-3 text-lg/7 font-medium">{name}</p>
      {company && <p className="text-body">{company}</p>}
      <address className="text-body not-italic">
        {addressLines(address).map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 text-body">
        {phone && <Contact label="Phone">{phone}</Contact>}
        <Contact label="Email">{email}</Contact>
      </dl>
    </section>
  );
}

function Contact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="text-ink">{children}</dd>
    </>
  );
}
