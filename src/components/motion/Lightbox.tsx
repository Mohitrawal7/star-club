"use client";

import { ArrowLeftOutlined, ArrowRightOutlined, CloseOutlined, ExpandOutlined } from "@ant-design/icons";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/content/types";

const svg = (src: string) => src.endsWith(".svg");

/** Photo grid with a full-screen viewer. The native dialog handles focus trapping, Escape and focus return. */
export default function Lightbox({ photos, layout = "wall" }: { photos: Photo[]; layout?: "wall" | "preview" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeFrom = useRef<number | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const current = index === null ? null : photos[index];
  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + photos.length) % photos.length));
  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };

  return (
    <>
      <ul className={`shots shots-${layout} shots-count-${Math.min(photos.length, 5)}`}>
        {photos.map((p, i) => (
          <li key={p.id} data-reveal="clip" style={{ "--i": i % 3 } as React.CSSProperties}>
            <button type="button" onClick={() => open(i)} aria-haspopup="dialog">
              <Image src={p.src} alt={p.alt} fill unoptimized={svg(p.src)} sizes="(max-width: 700px) 100vw, 640px" />
              <span className="shot-open" aria-hidden="true"><ExpandOutlined /> View</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        className="lightbox"
        aria-label="Photo viewer"
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current && (
          <figure>
            <div
              className="lightbox-stage"
              onPointerDown={(e) => { swipeFrom.current = e.clientX; }}
              onPointerUp={(e) => {
                const moved = swipeFrom.current === null ? 0 : e.clientX - swipeFrom.current;
                if (Math.abs(moved) > 50) step(moved < 0 ? 1 : -1);
                swipeFrom.current = null;
              }}
            >
              <Image key={current.id} src={current.src} alt={current.alt} fill unoptimized={svg(current.src)} sizes="100vw" draggable={false} />
            </div>
            <figcaption>
              <span aria-live="polite">{index! + 1} / {photos.length}</span>
              <span>{current.alt}</span>
            </figcaption>
          </figure>
        )}
        <div className="lightbox-controls">
          {photos.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><ArrowLeftOutlined aria-hidden="true" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photo"><ArrowRightOutlined aria-hidden="true" /></button>
            </>
          )}
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close photo viewer"><CloseOutlined aria-hidden="true" /></button>
        </div>
      </dialog>
    </>
  );
}
