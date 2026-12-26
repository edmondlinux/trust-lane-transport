import type { Status } from "@/lib/shipments";

export const search = {
  title: "Track your shipment",
  text: "See where your package is and when it should arrive.",
  help: "Track up to 10 numbers at once. Put a comma between them.",
};

/** Made up. It only shows what our numbers look like. */
export const exampleNumber = "TLT-7K3M-Q9XP-2HTV";

export const statusMeanings: Record<Status, string> = {
  pending: "We know about the package and will pick it up.",
  picked_up: "We have the package. It is at the start of its route.",
  in_transit: "The package is travelling to the next stop on its route.",
  customs: "Customs is checking the package. Sometimes duties have to be paid first.",
  out_for_delivery: "The courier has the package and is on the way to the address.",
  delivered: "The package was handed over.",
  delivery_failed: "The courier came, but couldn’t hand over the package.",
  on_hold: "The package is waiting. Customer Care can tell you why.",
  returned: "The package went back to its sender.",
  cancelled: "The shipment was stopped and won’t be delivered.",
};
