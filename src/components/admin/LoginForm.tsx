"use client";

import { useState } from "react";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { api } from "@/lib/admin/api";
import { readFields } from "@/lib/admin/fields";
import { ActionForm, FieldFrame, FormFailure, SaveButton, TextField, useField } from "./form";

/** The page somebody wanted before they had to log in. Never an address on another site. */
function wantedPage() {
  const next = new URLSearchParams(location.search).get("next") ?? "";
  return /^\/admin(?![^/?])/.test(next) ? next : "/admin";
}

async function logIn(form: HTMLFormElement) {
  await api("POST", "/auth/login", readFields(form));
  // A full page load, so nothing that was loaded before the login stays around.
  location.replace(wantedPage());
  // The button stays busy until the next page is here.
  await new Promise(() => {});
}

export function LoginForm() {
  return (
    <ActionForm onSave={logIn} aria-label="Log in" className="space-y-5">
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        missing="Enter your email address."
      />
      <PasswordField />
      <FormFailure />
      <SaveButton busyLabel="Logging in…" className="w-full">
        Log in
      </SaveButton>
    </ActionForm>
  );
}

function PasswordField() {
  const [shown, setShown] = useState(false);
  const field = useField({ name: "password", missing: "Enter your password." });
  const Icon = shown ? MdVisibilityOff : MdVisibility;
  return (
    <FieldFrame label="Password" id={field.id} problem={field.problem} optional={false}>
      <span className="relative block">
        <input
          {...field.props}
          type={shown ? "text" : "password"}
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          className={`${field.props.className} h-12 pr-13`}
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-control text-icon hover:text-ink"
        >
          <Icon aria-hidden className="size-5.5" />
        </button>
      </span>
    </FieldFrame>
  );
}
