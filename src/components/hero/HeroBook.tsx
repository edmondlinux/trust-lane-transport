"use client";

import Image, { getImageProps } from "next/image";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { MdArrowBack, MdArrowForward, MdPause, MdPlayArrow } from "react-icons/md";
import { cx } from "@/lib/cx";
import { PageTurner, type Photo, type Way } from "./page-turner";

export type HeroPicture = {
  /** Its name in the list under the text. */
  name: string;
  src: string;
  /** An upright version for phones, if the text would cover the subject. */
  phone?: string;
  alt: string;
  /** Brightness, from 0 to 1. White text has to stay readable on it. */
  light: number;
  /** Which part stays visible, as `object-position`: on phones, and on wider screens. */
  position: [string, string];
};

/** Time between two turns, in seconds. The turn itself takes about one of them. */
const SECONDS = 4.5;

/** A blue page with the world map. */
const coverFile = "/images/hero/cover.png";

type State = {
  /** The picture that was asked for, and the one to see until that has loaded. */
  index: number;
  shown: number;
  way: Way;
  wanted: number[];
  loaded: number[];
  /** The page that lies on the first picture until it is peeled off. */
  cover: "on" | "turning" | "off";
  /** Read out to people who can't see the picture change. */
  message: string;
};

type Action =
  | { type: "go"; to: number; way: Way; message?: string }
  | { type: "want"; pictures: number[] }
  | { type: "loaded"; picture: number }
  | { type: "cover"; cover: State["cover"] };

const add = (list: number[], items: number[]) =>
  items.every((item) => list.includes(item)) ? list : [...new Set([...list, ...items])];

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "go":
      return {
        ...state,
        index: action.to,
        shown: state.loaded.includes(action.to) ? action.to : state.shown,
        way: action.way,
        wanted: add(state.wanted, [action.to]),
        message: action.message ?? "",
      };
    case "want":
      return { ...state, wanted: add(state.wanted, action.pictures) };
    case "loaded":
      return {
        ...state,
        loaded: add(state.loaded, [action.picture]),
        shown: action.picture === state.index ? action.picture : state.shown,
      };
    case "cover":
      return state.cover === action.cover ? state : { ...state, cover: action.cover };
  }
}

/** The sizes of an upright picture. The browser picks one for its screen. */
const phoneFiles = (src: string) =>
  getImageProps({ src, alt: "", fill: true, sizes: "115vw", quality: 55 }).props.srcSet;

const lessMotion = "(prefers-reduced-motion: reduce)";

function useLessMotion() {
  return useSyncExternalStore(
    (changed) => {
      const query = window.matchMedia(lessMotion);
      query.addEventListener("change", changed);
      return () => query.removeEventListener("change", changed);
    },
    () => window.matchMedia(lessMotion).matches,
    () => false,
  );
}

/**
 * The top of Home: pictures that change like the pages of a book, behind the
 * text in `children`. Without WebGL, or for people who asked for less motion,
 * the pictures simply fade.
 */
export function HeroBook({
  pictures,
  labelledBy,
  className,
  children,
}: {
  pictures: HeroPicture[];
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, {
    index: 0,
    shown: 0,
    way: "open",
    wanted: [0],
    loaded: [],
    cover: "on",
    message: "",
  });
  const { index, shown, way, wanted, loaded, cover, message } = state;
  const next = (index + 1) % pictures.length;
  const previous = (index + pictures.length - 1) % pictures.length;

  const calm = useLessMotion();
  const [choice, setChoice] = useState<"play" | "pause">();
  const playing = choice ? choice === "play" : !calm;
  const [visible, setVisible] = useState(true);
  const [busy, setBusy] = useState(false);

  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const book = useRef<PageTurner | undefined>(undefined);
  const photos = useRef<Photo[]>([]);
  const coverImage = useRef<HTMLImageElement>(null);
  const turns = useRef(0);

  function go(to: number, direction: Way) {
    dispatch({ type: "go", to, way: direction, message: pictures[to].alt });
  }

  /** Lets the next picture show under the lifted corner of this one. */
  const peek = useEffectEvent(() => {
    const photo = photos.current[(shown + 1) % pictures.length];
    if (photo) book.current?.peek(photo);
  });

  /** Brings the book to the picture that should be on top. */
  const update = useEffectEvent(() => {
    const photo = photos.current[shown];
    if (!photo) return;
    const turner = book.current;
    if (!turner || !canvas.current) return dispatch({ type: "cover", cover: "off" });
    canvas.current.hidden = false;
    const image = coverImage.current;
    if (turner.showing) {
      // This also runs when another picture has loaded, and that may not cut a turn short.
      if (turner.showing !== photo) turner.turnTo(photo, way);
    } else if (cover === "on" && image?.complete && image.naturalWidth > 0) {
      turner.lay({ image, light: 1, shaded: false });
      turner.turnTo(photo, "open", 200);
      dispatch({ type: "cover", cover: "turning" });
    } else {
      turner.lay(photo);
      dispatch({ type: "cover", cover: "off" });
    }
    peek();
  });

  useEffect(() => {
    const element = canvas.current;
    if (!element || calm) return;
    const paper = getComputedStyle(element).getPropertyValue("--color-brand").trim();
    const turner = PageTurner.create(element, paper);
    if (!turner) return;
    book.current = turner;
    turner.onRest = () => {
      dispatch({ type: "cover", cover: "off" });
      peek();
    };
    update();

    function stop() {
      book.current = undefined;
      turner?.destroy();
      if (element) element.hidden = true;
    }
    element.addEventListener("webglcontextlost", stop, { once: true });
    return () => {
      element.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [calm]);

  useEffect(() => update(), [shown, loaded]);

  // The pictures next to this one load once the rest of the page has.
  useEffect(() => {
    let timer = 0;
    const load = () => {
      timer = window.setTimeout(() => dispatch({ type: "want", pictures: [next, previous] }), 400);
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      window.removeEventListener("load", load);
      clearTimeout(timer);
    };
  }, [next, previous]);

  useEffect(() => {
    let onScreen = true;
    const check = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        check();
      },
      { threshold: 0.3 },
    );
    if (section.current) observer.observe(section.current);
    document.addEventListener("visibilitychange", check);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  const running = cover !== "on" && playing && visible && !busy && loaded.includes(next);
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => {
      // One page opens, the next one closes.
      turns.current += 1;
      dispatch({ type: "go", to: next, way: turns.current % 2 ? "open" : "close" });
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [running, next]);

  /** A finger that moves the page. */
  const finger = useRef<{ x: number; y: number; at: number; to?: number; way: Way }>(undefined);

  function touch(event: PointerEvent) {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    finger.current = { x: event.clientX, y: event.clientY, at: event.timeStamp, way: "open" };
  }

  function move(event: PointerEvent) {
    const start = finger.current;
    if (!start) return;
    const x = event.clientX - start.x;
    if (start.to === undefined) {
      const y = Math.abs(event.clientY - start.y);
      if (Math.abs(x) < 10 && y < 10) return;
      if (Math.abs(x) < y) return void (finger.current = undefined);
      start.way = x < 0 ? "open" : "close";
      start.to = x < 0 ? next : previous;
      setBusy(true);
      const photo = photos.current[start.to];
      if (photo) book.current?.hold(photo, start.way);
    }
    book.current?.follow(progress(x, start.way));
  }

  function release(event: PointerEvent) {
    const start = finger.current;
    finger.current = undefined;
    if (start?.to === undefined) return;
    setBusy(false);
    const moved = progress(event.clientX - start.x, start.way);
    const quick = event.timeStamp - start.at < 350 && moved > 0.05;
    const done = event.type === "pointerup" && (quick || moved > 0.3);
    book.current?.letGo(done);
    if (done) go(start.to, start.way);
  }

  /** From 0 to 1, for a finger that moved this far. */
  function progress(x: number, direction: Way) {
    const width = section.current?.clientWidth ?? 1;
    return Math.min(Math.max((direction === "open" ? -x : x) / (width * 0.9), 0), 1);
  }

  /** Whether the mouse is on the lifted corner. */
  function onCorner({ clientX, clientY }: { clientX: number; clientY: number }) {
    const box = canvas.current?.getBoundingClientRect();
    return !!box && box.right - clientX + (box.bottom - clientY) < 105;
  }

  const iconButton =
    "grid size-11 place-items-center rounded-control transition-colors hover:bg-white/15";

  return (
    <section
      ref={section}
      aria-labelledby={labelledBy}
      // `useMotion` waits until this is gone.
      data-opening={cover === "off" ? undefined : ""}
      onPointerDown={touch}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      className={cx("on-dark relative touch-pan-y overflow-hidden bg-ink", className)}
    >
      <div
        data-hero-photo
        // A phone that is turned sideways loads another file into the same image.
        onLoadCapture={({ target }) =>
          target instanceof HTMLImageElement && book.current?.refresh(target)
        }
        className="absolute inset-0"
      >
        {pictures.map(
          ({ src, phone, alt, light, position }, i) =>
            wanted.includes(i) && (
              <picture key={src} className="absolute inset-0">
                {phone && <source media="(max-width: 47.99rem)" srcSet={phoneFiles(phone)} />}
                <Image
                  src={src}
                  alt={alt}
                  aria-hidden={i !== shown}
                  fill
                  loading="eager"
                  fetchPriority={i === 0 ? "high" : undefined}
                  quality={55}
                  sizes="(min-width: 48rem) 100vw, 180vw"
                  onLoad={(event) => {
                    photos.current[i] = { image: event.currentTarget, light, shaded: true };
                    dispatch({ type: "loaded", picture: i });
                  }}
                  style={
                    {
                      opacity: i === shown ? light : 0,
                      "--phone": position[0],
                      "--wide": position[1],
                    } as CSSProperties
                  }
                  className="object-cover object-(--phone) transition-opacity duration-700 md:object-(--wide)"
                />
              </picture>
            ),
        )}
        {/* The same gradients as in the page turner. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.62),transparent_65%),linear-gradient(rgb(0_0_0/0.46),transparent_26%)]" />
        <noscript>
          <style>{"[data-cover] { display: none }"}</style>
        </noscript>
        <Image
          ref={coverImage}
          data-cover
          src={coverFile}
          alt=""
          fill
          preload
          quality={55}
          sizes="(min-width: 48rem) 100vw, 180vw"
          className={cx(
            "bg-brand object-cover transition-opacity duration-700 motion-reduce:hidden",
            cover !== "on" && "opacity-0",
          )}
        />
        <canvas
          ref={canvas}
          hidden
          aria-hidden
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") return;
            const near = onCorner(event);
            const now = event.currentTarget.style;
            if (near === (now.cursor === "pointer")) return;
            now.cursor = near ? "pointer" : "";
            book.current?.lift(near);
          }}
          onPointerLeave={(event) => {
            event.currentTarget.style.cursor = "";
            book.current?.lift(false);
          }}
          onClick={(event) => onCorner(event) && go(next, "open")}
          className="absolute inset-0 size-full"
        />
      </div>

      <div className="pointer-events-none relative w-full *:pointer-events-auto">{children}</div>

      <div className="pointer-events-none absolute inset-x-0 bottom-5 xl:bottom-7">
        <div
          role="group"
          aria-label="Pictures"
          onPointerEnter={(event) => event.pointerType === "mouse" && setBusy(true)}
          onPointerLeave={(event) => event.pointerType === "mouse" && setBusy(false)}
          onFocus={(event) => event.target.matches(":focus-visible") && setBusy(true)}
          onBlur={() => setBusy(false)}
          className="shell flex items-center justify-center text-sm font-medium *:pointer-events-auto md:justify-between"
        >
          <ul className="flex gap-7 max-md:hidden xl:gap-9">
            {pictures.map(({ name }, i) => (
              <li key={name}>
                <button
                  type="button"
                  aria-current={i === index || undefined}
                  onClick={() => i !== index && go(i, i > index ? "open" : "close")}
                  className="group flex h-11 items-center text-white/85 transition-colors hover:text-white aria-current:text-white"
                >
                  <span className="border-b-2 border-white/0 py-1 transition-colors group-aria-current:border-white">
                    {name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Previous picture"
              onClick={() => go(previous, "close")}
              className={iconButton}
            >
              <MdArrowBack aria-hidden className="size-5" />
            </button>
            <span aria-hidden className="min-w-24 text-center md:hidden">
              {pictures[index].name}
            </span>
            <button
              type="button"
              aria-label="Next picture"
              onClick={() => go(next, "open")}
              className={iconButton}
            >
              <MdArrowForward aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              aria-label={playing ? "Pause the pictures" : "Play the pictures"}
              onClick={() => setChoice(playing ? "pause" : "play")}
              className={iconButton}
            >
              {playing ? (
                <MdPause aria-hidden className="size-5" />
              ) : (
                <MdPlayArrow aria-hidden className="size-5" />
              )}
            </button>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </section>
  );
}
