import type { Metadata } from "next";
import { LeaveChat } from "@/components/admin/LeaveChat";
import { LoginForm } from "@/components/admin/LoginForm";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { World } from "@/components/tracking/TrackingSearch";
import { WhiteLink } from "@/components/tracking/WhiteLink";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Log in",
  description: `For ${site.name} staff, to manage shipments.`,
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <>
      <Header tone="dark" current="/login" />
      <main id="main">
        <section aria-labelledby="hero" className="on-dark relative overflow-hidden bg-brand">
          <div className="shell relative z-1 grid-page items-start gap-y-9 pt-33 md:pt-40 xl:pt-47">
            <div className="col-span-12 max-md:text-center lg:col-span-6">
              <h1 id="hero" className="type-h1">
                Log in
              </h1>
              <p className="mt-4 type-body text-balance xl:mt-5">
                For {site.name} staff, to manage shipments. You can track a package without logging
                in.
              </p>
              <p className="mt-3">
                <WhiteLink href="/track">Track a package</WhiteLink>
              </p>
            </div>
            <div className="col-span-12 bg-white p-6 text-ink [--focus-ring:var(--color-brand)] md:p-8 lg:col-span-5 lg:col-start-8">
              <LoginForm />
            </div>
          </div>
          {/* The form stands in front of the east of the map. */}
          <div className="lg:-mt-32 xl:-mt-34">
            <World />
          </div>
        </section>
      </main>
      {/* No chat: a script from another website has no business where staff type their password. */}
      <LeaveChat />
      <Footer chat={false} />
    </>
  );
}
