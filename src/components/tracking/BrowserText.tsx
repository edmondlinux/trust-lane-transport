"use client";

import { useId } from "react";

export const onServer = () => typeof window === "undefined";

/**
 * Text only the browser knows. The small script replaces the server's text
 * before anything is painted, as the Next.js guide "How to prevent flash before
 * hydration" explains.
 */
export function BrowserText({
  text,
  expression,
  dateTime,
}: {
  text: string;
  expression: string;
  dateTime?: string;
}) {
  const id = useId();
  const Tag = dateTime ? "time" : "span";
  return (
    <>
      <Tag id={id} dateTime={dateTime} suppressHydrationWarning>
        {text}
      </Tag>
      <script
        type={onServer() ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `{let e=document.getElementById(${JSON.stringify(id)});if(e)e.textContent=${expression}}`,
        }}
      />
    </>
  );
}
