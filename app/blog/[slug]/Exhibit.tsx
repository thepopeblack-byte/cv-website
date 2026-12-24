"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Expand, Minus, Plus, X } from "lucide-react";
import styles from "./investigation.module.css";

type View = {
  label: string;
  url: string;
  alt: string;
  caption?: string;
  dimensions: { width: number; height: number };
};

export function Exhibit({ image }: { image: View & { details?: View[] } }) {
  const [selected, setSelected] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const views = [image, ...(image.details ?? [])];
  const view = views[selected];
  const { width, height } = view.dimensions;

  function open() {
    setZoom(1);
    dialog.current?.showModal();
  }

  return (
    <figure className={styles.exhibit}>
      {views.length > 1 && (
        <div className={styles.controls} role="group" aria-label="Graph views">
          {views.map(({ label }, index) => (
            <button key={label} type="button" aria-pressed={index === selected}
              onClick={() => setSelected(index)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <button type="button" className={styles.enlarge} onClick={open}
        aria-haspopup="dialog" aria-label={`Enlarge: ${view.label}`}>
        <Image src={view.url} alt={view.alt} width={width} height={height}
          sizes="(max-width: 768px) 100vw, 880px" />
        <span><Expand size={15} aria-hidden="true" /> Zoom</span>
      </button>
      <figcaption aria-live="polite">{view.caption}</figcaption>
      <dialog ref={dialog} aria-label={view.label} className={styles.viewer}
        onClose={() => setZoom(null)}>
        <div className={styles.controls}>
          <button type="button" onClick={() => setZoom(0)}>Fit all</button>
          <button type="button" onClick={() => setZoom(1)}>Fit width</button>
          <button type="button" aria-label="Zoom out" disabled={!zoom || zoom <= 0.5}
            onClick={() => setZoom(Math.max(0.5, (zoom || 1) / 1.5))}>
            <Minus size={17} />
          </button>
          <button type="button" aria-label="Zoom in" disabled={zoom === 6}
            onClick={() => setZoom(Math.min(6, (zoom || 1) * 1.5))}>
            <Plus size={17} />
          </button>
          <button type="button" aria-label="Close image" onClick={() => dialog.current?.close()}>
            <X size={20} />
          </button>
        </div>
        {zoom !== null && (
          <div className={styles.canvas} tabIndex={0} role="region" aria-label="Scrollable image">
            <Image unoptimized src={view.url} alt={view.alt} width={width} height={height}
              style={zoom === 0 ? { width: "100%", height: "100%", objectFit: "contain" }
                : { width: `${zoom * 100}%`, height: "auto" }} />
          </div>
        )}
      </dialog>
    </figure>
  );
}
