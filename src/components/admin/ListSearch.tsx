"use client";

import Form from "next/form";
import { useFormStatus } from "react-dom";
import { cx } from "@/lib/cx";

/** The white bar on blue. A new search looks through all shipments again. */
export function ListSearch({ value }: { value: string }) {
  return (
    <Form action="/admin" role="search">
      <div className="flex rounded-control bg-white p-1 text-ink outline-2 outline-white/0 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-white xl:h-16 xl:p-2">
        <input
          key={value}
          name="q"
          type="search"
          defaultValue={value}
          maxLength={100}
          aria-label="Search shipments"
          placeholder="Number, name, email or city"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-white/0 px-3 text-base text-ellipsis outline-none placeholder:text-body max-md:placeholder:text-sm md:px-5"
        />
        <SearchButton />
      </div>
    </Form>
  );
}

function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-disabled={pending}
      className={cx(
        "h-10 shrink-0 rounded-control bg-ink px-3.5 text-sm font-semibold text-white transition-colors hover:bg-ink/75 xl:h-12 xl:min-w-22",
        pending && "cursor-progress opacity-70",
      )}
    >
      {pending ? "Searching…" : "Search"}
    </button>
  );
}
