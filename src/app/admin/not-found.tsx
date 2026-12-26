import type { Metadata } from "next";
import Link from "next/link";
import { buttonLook } from "@/components/admin/button";

export const metadata: Metadata = { title: "Shipment not found" };

export default function ShipmentNotFound() {
  return (
    <div className="shell pt-14 pb-25 md:pt-20 xl:pb-30">
      <h1 className="type-h2">This shipment isn’t here</h1>
      <p className="mt-4 mb-8 max-w-xl type-body text-body">
        It was deleted, or the address isn’t complete.
      </p>
      <Link href="/admin" className={buttonLook("main")}>
        All shipments
      </Link>
    </div>
  );
}
