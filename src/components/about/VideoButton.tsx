"use client";

import { useRef } from "react";
import { MdClose, MdPlayArrow } from "react-icons/md";

/** Play button on the hero photo. The film opens in a window of its own. */
export function VideoButton({ film }: { film: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Play our film"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          void video.current?.play();
        }}
        className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-ink ring-4 ring-white/40 transition-[box-shadow] duration-200 hover:ring-8 md:size-16 md:ring-6 md:hover:ring-10 xl:size-[90px] xl:ring-8 xl:hover:ring-12"
      >
        <MdPlayArrow aria-hidden className="size-4 md:size-7 xl:size-9" />
      </button>

      <dialog
        ref={dialog}
        aria-label="Our film"
        onClose={() => video.current?.pause()}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto w-[min(100%-3rem,60rem)] max-w-none bg-ink text-white [--focus-ring:var(--color-white)] backdrop:bg-ink/80"
      >
        <div className="relative">
          <video
            ref={video}
            src={film}
            controls
            playsInline
            preload="none"
            className="aspect-video w-full"
          />
          <button
            type="button"
            aria-label="Close video window"
            onClick={close}
            className="absolute top-3 right-3 grid size-12 place-items-center rounded-full bg-ink/60 hover:bg-ink"
          >
            <MdClose aria-hidden className="size-6" />
          </button>
        </div>
      </dialog>
    </>
  );
}
