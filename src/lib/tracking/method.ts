import type { Method, StopState, Tracking } from "@/lib/shipments";

type Travelling = Pick<Tracking, "status" | "method"> & {
  transitTree: { state: StopState; method?: Method | null }[];
};

/** What the shipment travels with now. The last stretch is always by courier. */
export function currentMethod({ status, transitTree, method }: Travelling): Method {
  if (status === "out_for_delivery" || status === "delivery_failed") return "road";
  return transitTree.find((stop) => stop.state === "upcoming")?.method ?? method;
}
