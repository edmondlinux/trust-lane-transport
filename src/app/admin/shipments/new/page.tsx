import type { Metadata } from "next";
import { Suspense } from "react";
import { FormPage } from "@/components/admin/FormPage";
import { ShipmentForm } from "@/components/admin/ShipmentForm";
import { readyServices, requireLogin } from "@/lib/admin/data";
import { makeTrackingNumber } from "@/lib/tracking/numbers";

export const metadata: Metadata = { title: "New shipment" };

export default function NewShipmentPage() {
  return (
    <FormPage title="New shipment" back={{ href: "/admin", label: "All shipments" }}>
      <Suspense fallback={<p className="text-body">Loading the form…</p>}>
        <NewShipment />
      </Suspense>
    </FormPage>
  );
}

async function NewShipment() {
  await requireLogin("/admin/shipments/new");
  return <ShipmentForm firstNumber={makeTrackingNumber()} ready={await readyServices()} />;
}
