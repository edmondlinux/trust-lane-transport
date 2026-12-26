"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ApiProblem } from "@/lib/admin/api";
import { cx } from "@/lib/cx";
import { FieldFrame, noAutofill, useField } from "./form";

type Props<Item> = {
  label: string;
  name: string;
  /** What to say when this is left empty. Without it, the field is optional. */
  missing?: string;
  help?: string;
  className?: string;
  maxLength: number;
  value: string;
  onType: (text: string) => void;
  onPick: (item: Item) => void;

  /** What is in the list, for people who can't see it: one, several. */
  nouns: [string, string];
  canSearch: (text: string) => boolean;
  search: (text: string, signal: AbortSignal) => Promise<Item[]>;
  /** Milliseconds to wait until somebody stops typing. */
  pause: number;
  /** The two lines of a suggestion. */
  lines: (item: Item) => [string, string];
  /** Enter picks the first suggestion right away. */
  startsAtFirst?: boolean;
  /** Without it, the field says nothing while it searches, finds nothing or fails. */
  nothingFound?: string;
  /** Below the list. */
  credit?: ReactNode;
};

/** A text field that suggests something while somebody types. Any other text is fine too. */
export function SuggestField<Item>({
  label,
  name,
  missing,
  help,
  className,
  maxLength,
  value,
  onType,
  onPick,
  nouns: [one, several],
  canSearch,
  search,
  pause,
  lines,
  startsAtFirst,
  nothingFound,
  credit,
}: Props<Item>) {
  const field = useField({ name, missing, help });
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState<string>();
  /** The suggestion that Enter picks, or -1. */
  const [marked, setMarked] = useState(-1);
  const running = useRef<AbortController>(null);
  const pressed = useRef<Item>(null);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const open = items.length > 0;
  const listId = `${field.id}-list`;

  const close = () => {
    running.current?.abort();
    setItems([]);
    setNote(undefined);
  };
  useEffect(() => () => running.current?.abort(), []);
  // The field can be at the bottom of the screen, with the list below it.
  useEffect(() => {
    list.current?.scrollTo(0, 0);
    if (items.length > 0 || note) {
      box.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [items, note]);
  /** For the arrow keys. A long list has its own scroll bar. */
  const markWithKey = (index: number) => {
    setMarked(index);
    list.current?.children[index].scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  async function suggest(text: string) {
    running.current?.abort();
    if (!canSearch(text)) return close();
    const { signal } = (running.current = new AbortController());
    // The last suggestions stay until the next ones are there.
    if (nothingFound && !open) setNote("Searching…");
    await new Promise((resolve) => setTimeout(resolve, pause));
    if (signal.aborted) return;
    try {
      const found = await search(text, signal);
      if (signal.aborted) return;
      setItems(found);
      setMarked(startsAtFirst ? 0 : -1);
      setNote(found.length > 0 ? undefined : nothingFound);
    } catch (error) {
      // Without suggestions this is still a normal text field.
      if (signal.aborted || !nothingFound) return;
      if (!(error instanceof ApiProblem)) throw error;
      setItems([]);
      setNote(error.message);
    }
  }

  function pick(item: Item) {
    close();
    onPick(item);
  }

  return (
    <FieldFrame
      {...{ label, help, className, id: field.id, problem: field.problem, optional: !missing }}
    >
      <div className="relative">
        <input
          {...field.props}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && marked >= 0 ? `${listId}-${marked}` : undefined}
          autoComplete={noAutofill}
          spellCheck={false}
          maxLength={maxLength}
          value={value}
          onChange={(event) => {
            onType(event.target.value);
            void suggest(event.target.value);
          }}
          onClick={() => !open && void suggest(value)}
          onBlur={(event) => {
            // Somebody who looks something up in another window finds the list as it was.
            if (document.activeElement !== event.currentTarget) close();
          }}
          onKeyDown={(event) => {
            const { key } = event;
            // Enter can also be the end of a word in Japanese or Chinese.
            if (event.nativeEvent.isComposing) return;
            const last = items.length - 1;
            if (key === "ArrowDown" && !open) void suggest(value);
            else if (key === "Escape" && (open || note)) close();
            else if (!open) return;
            else if (key === "ArrowDown") markWithKey(marked === last ? 0 : marked + 1);
            else if (key === "ArrowUp") markWithKey(marked <= 0 ? last : marked - 1);
            else if (key !== "Enter") return;
            else if (marked < 0) close();
            else pick(items[marked]);
            event.preventDefault();
          }}
          className={cx(field.props.className, "h-12")}
        />
        <div
          ref={box}
          hidden={!open && !note}
          // Keeps the cursor in the field. Without it there, the list would close.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-10 mt-1 scroll-mb-4 rounded-control border border-icon/70 bg-white py-1"
        >
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={`Matching ${several}`}
            hidden={!open}
            className="max-h-84 overflow-y-auto overscroll-contain"
          >
            {items.map((item, index) => {
              const [first, second] = lines(item);
              return (
                <li
                  key={index}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={index === marked}
                  onPointerMove={() => setMarked(index)}
                  // Picks on the press, and not on the click that ends it. In between, other
                  // suggestions can come in and take the place of the one somebody has chosen.
                  onPointerDown={() => {
                    pressed.current = item;
                  }}
                  onMouseDown={({ button }) => button === 0 && pick(pressed.current ?? item)}
                  // Screen readers and voice control only click.
                  onClick={() => pick(item)}
                  className="cursor-pointer px-4 py-2 aria-selected:bg-control"
                >
                  <span className="block text-base/6 font-medium">{first}</span>
                  <span className="block text-sm/5 text-body">{second}</span>
                </li>
              );
            })}
          </ul>
          {open && credit && <p className="px-4 pt-2 pb-1 text-sm/5 text-body">{credit}</p>}
          {note && <p className="px-4 py-2 text-sm/5 text-body">{note}</p>}
        </div>
        <span role="status" className="sr-only">
          {open ? `${items.length} ${items.length === 1 ? one : several} found` : note}
        </span>
      </div>
    </FieldFrame>
  );
}
