import type { Metadata } from "next";
import { Suspense } from "react";
import { FormPage } from "@/components/admin/FormPage";
import { ShipmentForm } from "@/components/admin/ShipmentForm";
import { getShipment, readyServices } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Edit shipment" };

type Props = Pick<PageProps<"/admin/shipments/[id]/edit">, "params">;

export default function EditShipmentPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-60 bg-brand" />}>
      <EditShipment params={params} />
    </Suspense>
  );
}

async function EditShipment({ params }: Props) {
  const { id } = await params;
  const page = `/admin/shipments/${id}`;
  const [shipment, ready] = await Promise.all([
    getShipment(id, `${page}/edit`),
    readyServices(),
  ]);
  return (
    <FormPage title="Edit shipment" back={{ href: page, label: shipment.trackingNumber }}>
      <ShipmentForm shipment={shipment} ready={ready} />
    </FormPage>
  );
}
