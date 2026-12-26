import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { TrackingHelp } from "@/components/tracking/TrackingHelp";
import { TrackingList } from "@/components/tracking/TrackingList";
import { TrackingResult } from "@/components/tracking/TrackingResult";
import { TrackingSearch } from "@/components/tracking/TrackingSearch";
import { WhileLooking } from "@/components/tracking/WhileLooking";
import { WhiteLink } from "@/components/tracking/WhiteLink";
import { search } from "@/content/tracking";
import { findTracking } from "@/lib/tracking/find";
import { readTrackingInput, type TrackingInput } from "@/lib/tracking/numbers";

type Props = PageProps<"/track">;

type Input = TrackingInput & { typed: string };

/** What was typed, from `?number=A,B` or `?number=A&number=B`. Undefined on a first visit. */
async function readNumbers(searchParams: Props["searchParams"]): Promise<Input | undefined> {
  const { number } = await searchParams;
  if (number === undefined) return undefined;
  const typed = [number].flat().join(", ");
  return { typed, ...readTrackingInput(typed) };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const numbers = (await readNumbers(searchParams))?.numbers ?? [];
  if (numbers.length === 0) return { title: search.title, description: search.text };
  return {
    title: numbers.length === 1 ? `Track ${numbers[0]}` : `Track ${numbers.length} shipments`,
    robots: { index: false },
  };
}

export default function TrackPage({ searchParams }: Props) {
  return (
    <>
      <Header tone="dark" current="/track" />
      <main id="main">
        <Suspense
          fallback={
            <Suspense>
              <WhileLooking />
            </Suspense>
          }
        >
          <Results searchParams={searchParams} />
        </Suspense>
        {/* A first visit. This is there from the start, and nothing takes its place while
            somebody is already typing. Only results do, and then they are what you see. */}
        <div className="[[data-results]~&]:hidden">
          <TrackingSearch {...search} id="search" />
        </div>
        <TrackingHelp />
      </main>
      <Footer />
    </>
  );
}

async function Results({ searchParams }: Pick<Props, "searchParams">) {
  const input = await readNumbers(searchParams);
  return (
    input && (
      <div data-results>
        <Answer {...input} />
      </div>
    )
  );
}

async function Answer({ typed, numbers, problem }: Input) {
  if (problem) return <TrackingSearch {...search} value={typed} problem={problem} />;

  const results = await Promise.all(numbers.map(findTracking));
  if (results.every(({ state }) => state === "unavailable")) {
    return (
      <TrackingSearch
        title="Tracking isn’t available right now"
        text={`This is a problem with our website, not with your ${results.length > 1 ? "packages" : "package"}. Try again in a few minutes.`}
        value={numbers.join(", ")}
      >
        <p className="mt-6">
          <WhiteLink href="/customer-care#contact">Contact Customer Care</WhiteLink>
        </p>
      </TrackingSearch>
    );
  }
  if (results.length > 1) return <TrackingList results={results} />;

  const [result] = results;
  if (result.state === "found") return <TrackingResult tracking={result.tracking} />;
  return (
    <TrackingSearch
      title="We can’t find this number"
      text="Compare it with the number in your email from us, then try again."
      value={result.number}
    />
  );
}
