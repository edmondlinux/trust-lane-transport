import type { ReactNode } from "react";

/** One row of a description list: a label, and its value on the right. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-2 border-b border-line py-3">
      <dt className="text-body">{label}</dt>
      <dd className="font-medium wrap-anywhere">{children}</dd>
    </div>
  );
}
