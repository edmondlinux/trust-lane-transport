"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { LocalTime } from "@/components/tracking/LocalTime";
import { api, ApiProblem } from "@/lib/admin/api";
import type { SentEmail } from "@/lib/admin/types";
import { cx } from "@/lib/cx";

const shownFirst = 4;

/** Emails about one shipment, and whether they were sent. */
export function SentEmails({ emails, number }: { emails: SentEmail[]; number: string }) {
  const router = useRouter();
  const waiting = emails.some(({ status }) => status === "pending" || status === "sending");

  useEffect(() => {
    if (!waiting) return;
    // Sending takes a few seconds. After a minute, something else is wrong.
    const timer = setInterval(() => router.refresh(), 3000);
    const end = setTimeout(() => clearInterval(timer), 60_000);
    return () => {
      clearInterval(timer);
      clearTimeout(end);
    };
  }, [waiting, router]);

  if (emails.length === 0) return <p className="mt-3 text-body">None yet.</p>;
  const list = (some: SentEmail[]) => (
    <ul>
      {some.map((email) => (
        <Email key={email.id} email={email} number={number} />
      ))}
    </ul>
  );
  const older = emails.slice(shownFirst);
  return (
    <div className="mt-2">
      {list(emails.slice(0, shownFirst))}
      {older.length > 0 && (
        <details>
          <summary className="cursor-pointer py-3 text-sm/6 font-medium text-brand hover:text-brand-dark">
            Show {older.length} older
          </summary>
          {list(older)}
        </details>
      )}
    </div>
  );
}

function Email({ email, number }: { email: SentEmail; number: string }) {
  const router = useRouter();
  const [busy, startSending] = useTransition();
  const [problem, setProblem] = useState("");
  const { id, to, subject, status, error, sentAt } = email;
  // "TLT-…: your shipment is in customs" becomes "Your shipment is in customs".
  const title = subject.replace(`${number}: your`, "Your");
  const sending = busy || status === "pending" || status === "sending";

  return (
    <li className="border-b border-line py-3 text-sm/6 wrap-anywhere">
      <p className="font-medium">{title}</p>
      <p className="text-body">{to}</p>
      <div className="flex items-baseline justify-between gap-4">
        <p
          role="status"
          className={cx((status === "failed" || problem) && !sending ? "text-error" : "text-body")}
        >
          {sending && "Sending…"}
          {!sending && problem}
          {!sending && !problem && status === "sent" && sentAt && (
            <>
              Sent <LocalTime iso={sentAt} format="short" />
            </>
          )}
          {!sending && !problem && status === "skipped" && "Not sent. Email isn’t set up yet."}
          {!sending && !problem && status === "failed" && `Not sent. ${error ?? ""}`}
        </p>
        {!sending && (
          <button
            type="button"
            onClick={() =>
              startSending(async () => {
                setProblem("");
                try {
                  await api("POST", `/emails/${id}/resend`);
                } catch (failure) {
                  if (!(failure instanceof ApiProblem)) throw failure;
                  setProblem(failure.message);
                }
                router.refresh();
              })
            }
            className="shrink-0 font-medium text-brand underline underline-offset-4 hover:text-brand-dark"
          >
            Send again
            <span className="sr-only">
              {" "}
              to {to}: {title}
            </span>
          </button>
        )}
      </div>
    </li>
  );
}
