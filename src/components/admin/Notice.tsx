import { MdCheck } from "react-icons/md";
import { ForgetNotice } from "./ForgetNotice";

const notices = {
  created: "Shipment created. Your customers can track it with this number.",
  changed: "Changes saved. The customer’s page shows them now.",
  deleted: "Shipment deleted.",
};

/** Says what just happened, after a form that ends on another page. */
export function Notice({ name }: { name?: string | string[] }) {
  const text = notices[name as keyof typeof notices];
  if (!text) return null;
  return (
    <p
      role="status"
      className="mb-8 flex items-center gap-2.5 rounded-control bg-white px-4 py-3 font-medium text-ink"
    >
      <MdCheck aria-hidden className="size-5.5 shrink-0 text-brand" />
      {text}
      <ForgetNotice />
    </p>
  );
}
