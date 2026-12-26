import type { staffEmail, staffEvent, staffView } from "@/server/shipments/tree";

/** A value after a trip through JSON, where dates are text. */
export type Json<T> = T extends Date
  ? string
  : T extends object
    ? { [Key in keyof T]: Json<T[Key]> }
    : T;

/** What the API tells staff about a shipment. */
export type StaffShipment = Json<ReturnType<typeof staffView>>;
export type StaffStop = StaffShipment["from"];
export type LedgerRecord = Json<ReturnType<typeof staffEvent>>;
export type SentEmail = Json<ReturnType<typeof staffEmail>>;
