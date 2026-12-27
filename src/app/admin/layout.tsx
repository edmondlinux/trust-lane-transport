import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { LeaveChat } from "@/components/admin/LeaveChat";
import { site } from "@/content/site";
import { findStaff } from "@/lib/admin/data";

export const metadata: Metadata = {
  title: { default: "Shipments", template: `%s | ${site.name}` },
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <LeaveChat />
      <AdminHeader
        name={
          <Suspense>
            <StaffName />
          </Suspense>
        }
      />
      <main id="main">{children}</main>
    </>
  );
}

/** The page below says so when the database is down, so the name can just be missing. */
async function StaffName() {
  return (await findStaff().catch(() => null))?.name;
}
