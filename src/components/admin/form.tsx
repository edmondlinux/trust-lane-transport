"use client";

import {
  createContext,
  type ComponentProps,
  type ReactNode,
  use,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { flushSync } from "react-dom";
import { MdKeyboardArrowDown } from "react-icons/md";
import { ApiProblem } from "@/lib/admin/api";
import { checkFields } from "@/lib/admin/fields";
import { cx } from "@/lib/cx";
import { type ButtonLook, buttonLook } from "./button";

type Problems = Record<string, string>;
const FormState = createContext<{
  problems: Problems;
  busy: boolean;
  failure: ReactNode;
  /** Takes away the problems of fields whose names start like this. */
  forget: (start: string) => void;
}>({ problems: {}, busy: false, failure: null, forget: () => {} });
export const useFormState = () => use(FormState);

/**
 * A form that saves with our API. It checks the fields first, puts each problem
 * under its field, and keeps what was typed when saving fails.
 */
export function ActionForm({
  onSave,
  children,
  ...props
}: Omit<ComponentProps<"form">, "onSubmit"> & {
  onSave: (form: HTMLFormElement) => Promise<void>;
}) {
  const [problems, setProblems] = useState<Problems>({});
  const [failure, setFailure] = useState<ReactNode>(null);
  const [busy, startSaving] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const forget = (start: string) =>
    setProblems((old) =>
      Object.fromEntries(Object.entries(old).filter(([name]) => !name.startsWith(start))),
    );

  /** Shows what is wrong, then goes to the first field that needs attention. */
  function show(found: Problems, message: ReactNode) {
    const names = [...form.current!.elements].map((element) => element.getAttribute("name"));
    const known = names.find((name) => name && found[name]);
    const others = Object.keys(found).filter((name) => !names.includes(name));
    flushSync(() => {
      setProblems(found);
      setFailure(others.length > 0 ? others.map((name) => found[name]).join(" ") : message);
    });
    if (!known) return;
    const field = form.current!.elements.namedItem(known);
    (field instanceof RadioNodeList ? (field[0] as HTMLElement) : (field as HTMLElement)).focus();
  }

  async function save() {
    try {
      await onSave(form.current!);
    } catch (error) {
      if (!(error instanceof ApiProblem)) throw error;
      const loggedOut = error.status === 401 && !location.pathname.startsWith("/login");
      show(error.fields, loggedOut ? <LoggedOut /> : error.message);
    }
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (busy) return;
        const found = checkFields(event.currentTarget);
        if (Object.keys(found).length > 0) return show(found, "Check the marked fields.");
        setProblems({});
        setFailure(null);
        startSaving(save);
      }}
      onChange={(event) => {
        const { name } = event.target as unknown as HTMLInputElement;
        if (problems[name]) setProblems({ ...problems, [name]: "" });
      }}
      {...props}
    >
      <FormState value={{ problems, busy, failure, forget }}>{children}</FormState>
    </form>
  );
}

/** What was typed must not get lost, so the login page opens beside it. */
function LoggedOut() {
  return (
    <>
      You’ve been logged out.{" "}
      <a href="/login?next=/admin" target="_blank" className="underline underline-offset-4">
        Log in again in a new tab
      </a>
      , then come back and save.
    </>
  );
}

const never = () => () => {};
/**
 * False until the page's scripts run. Before that, a browser would send the form by
 * itself and put everything in the address, passwords too.
 */
const useReady = () => useSyncExternalStore(never, () => true, () => false);

/** Saves the form around it. */
export function SaveButton({
  children,
  busyLabel,
  look = "main",
  className,
}: {
  children: ReactNode;
  busyLabel: string;
  look?: ButtonLook;
  className?: string;
}) {
  const { busy } = use(FormState);
  const ready = useReady();
  return (
    <button
      type="submit"
      disabled={!ready}
      aria-disabled={busy}
      // Saving is so quick that the second click of a double click would save again.
      onClick={(event) => event.detail > 1 && event.preventDefault()}
      className={buttonLook(look, cx(busy && "cursor-progress opacity-70", className))}
    >
      {busy ? busyLabel : children}
    </button>
  );
}

/** What went wrong with the form as a whole. */
export function FormFailure({ className }: { className?: string }) {
  const { failure } = use(FormState);
  return (
    <div role="alert" className={cx("text-sm/6 font-medium text-error", Boolean(failure) && className)}>
      {failure}
    </div>
  );
}

/**
 * Browsers put the addresses they have saved on top of a form, even with "off". They
 * leave a field alone when they don't know the word.
 */
export const noAutofill = "shipment";

const control =
  "w-full rounded-control border border-icon/70 bg-white px-4 text-base text-ink placeholder:text-body aria-invalid:border-error aria-invalid:ring-1 aria-invalid:ring-error";

type FieldProps = {
  label: string;
  name: string;
  /** What to say when this is left empty. Without it, the field is optional. */
  missing?: string;
  help?: ReactNode;
  className?: string;
};

/** What every kind of field needs: an id, its problem, and how they belong together. */
export function useField({ name, missing, help }: Pick<FieldProps, "name" | "missing" | "help">) {
  const id = useId();
  const problem = use(FormState).problems[name];
  return {
    id,
    problem,
    props: {
      id,
      name,
      required: Boolean(missing),
      "data-missing": missing,
      "aria-invalid": problem ? true : undefined,
      "aria-describedby":
        cx(problem && `${id}-problem`, Boolean(help) && `${id}-help`) || undefined,
      className: control,
    },
  };
}

export function FieldFrame({
  id,
  label,
  problem,
  optional,
  help,
  className,
  children,
}: Pick<FieldProps, "label" | "help" | "className"> & {
  id: string;
  problem?: string;
  optional: boolean;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex justify-between gap-3 text-sm/6 font-medium">
        {label}
        {optional && <span className="font-normal text-body">Optional</span>}
      </label>
      {children}
      {problem && (
        <p id={`${id}-problem`} className="mt-1.5 text-sm/5 font-medium text-error">
          {problem}
        </p>
      )}
      {help && (
        <p id={`${id}-help`} className="mt-1.5 text-sm/5 text-body">
          {help}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  name,
  missing,
  help,
  className,
  ...input
}: FieldProps & Omit<ComponentProps<"input">, keyof FieldProps>) {
  const field = useField({ name, missing, help });
  return (
    <FieldFrame
      {...{ label, help, className, id: field.id, problem: field.problem, optional: !missing }}
    >
      <input autoComplete={noAutofill} {...input} {...field.props} className={cx(control, "h-12")} />
    </FieldFrame>
  );
}

export function TextArea({
  label,
  name,
  missing,
  help,
  className,
  ...input
}: FieldProps & Omit<ComponentProps<"textarea">, keyof FieldProps>) {
  const field = useField({ name, missing, help });
  return (
    <FieldFrame
      {...{ label, help, className, id: field.id, problem: field.problem, optional: !missing }}
    >
      <textarea rows={3} {...input} {...field.props} className={cx(control, "block py-3")} />
    </FieldFrame>
  );
}

/** A list. With `missing`, somebody has to choose something, and the first option is empty. */
export function SelectField({
  label,
  name,
  missing,
  help,
  className,
  children,
  ...input
}: FieldProps & Omit<ComponentProps<"select">, keyof FieldProps>) {
  const field = useField({ name, missing, help });
  return (
    <FieldFrame
      {...{ label, help, className, id: field.id, problem: field.problem, optional: false }}
    >
      <Select {...input} {...field.props} className={undefined}>
        {children}
      </Select>
    </FieldFrame>
  );
}

/** A native list, with the site's own arrow. */
export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select {...props} className={cx(control, "h-12 appearance-none pr-10", className)} />
      <MdKeyboardArrowDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-icon"
      />
    </span>
  );
}

export function CheckField({
  label,
  help,
  ...input
}: { label: ReactNode; help?: ReactNode } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label className="inline-flex items-start gap-3 py-1 text-base/6">
        <input
          type="checkbox"
          aria-describedby={help ? id : undefined}
          {...input}
          className="mt-0.5 size-5 shrink-0 accent-brand"
        />
        {label}
      </label>
      {help && (
        <p id={id} className="ml-8 text-sm/5 text-body">
          {help}
        </p>
      )}
    </div>
  );
}
