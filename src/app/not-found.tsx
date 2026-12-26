import type { Metadata } from "next";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LinkRows } from "@/components/site/MoreLinks";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="shell pt-12 pb-25 md:pt-20 xl:pt-24 xl:pb-30">
        <h1 className="type-h1">Page not found</h1>
        <p className="mt-5 max-w-xl type-body text-body">
          Check the address for typing mistakes, or go to one of these pages.
        </p>
        <div className="mt-10 border-t border-line pt-3 xl:mt-15">
          <LinkRows
            links={[
              { label: "Track a shipment", href: "/track" },
              { label: "What we transport", href: "/what-we-transport" },
              { label: "Customer Care", href: "/customer-care" },
              { label: "Home", href: "/" },
            ]}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
