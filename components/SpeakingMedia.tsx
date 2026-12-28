"use client";

import { ArrowUpRight, Play, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Container } from "@/components/Container";
import {
  ControlledScene,
  type ControlledSceneItem,
} from "@/components/ControlledScene";
import { speakingMediaItems, type PortfolioItem } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

type ActiveMedia = Pick<PortfolioItem, "title" | "videoEmbedUrl"> | null;

function withAutoplay(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}autoplay=1`;
}

export function SpeakingMedia() {
  const [activeMedia, setActiveMedia] = useState<ActiveMedia>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mediaTriggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollPositionRef = useRef(0);

  useEffect(() => {
    if (!activeMedia) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    scrollPositionRef.current = window.scrollY;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    // A native modal keeps keyboard focus inside the player, including its iframe.
    const dialog = dialogRef.current;
    dialog?.showModal();
    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.scrollTo({ top: scrollPositionRef.current, behavior: "instant" });
      window.requestAnimationFrame(() => {
        mediaTriggerRef.current?.focus({ preventScroll: true });
      });
    };
  }, [activeMedia]);

  const mediaPanels: ControlledSceneItem[] = speakingMediaItems.map(
    (item, index) => ({
      id: item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      label:
        [
          "Encryption Day",
          "Solana Summit",
          "Tech Talk",
          "Secret Agent",
          "Daybreak Extra",
          "Alt Kings",
          "Web3 Lagos",
          "Cybertech Africa",
          "CoCreate",
          "SiBAN Summit",
        ][index] ?? item.title,
      content: (
        <article className="media-card media-feature-card">
          <div className="image-panel media-image-panel relative">
            <Image
              src={item.image}
              alt={item.imageAlt ?? item.title}
              fill
              className="media-poster-image"
              style={
                item.imageObjectPosition
                  ? { objectPosition: item.imageObjectPosition }
                  : undefined
              }
              sizes="(min-width: 1180px) 34vw, 100vw"
            />
            {item.videoEmbedUrl ? (
              <button
                type="button"
                className={
                  item.posterActionSide === "right"
                    ? "media-poster-action media-poster-action--right"
                    : "media-poster-action"
                }
                aria-label={`Play video: ${item.title}`}
                onClick={(event) => {
                  mediaTriggerRef.current = event.currentTarget;
                    trackEvent("speaking_video_open", { video_title: item.title });
                  setActiveMedia({
                    title: item.title,
                    videoEmbedUrl: item.videoEmbedUrl,
                  });
                }}
              >
                <span className="media-poster-label" aria-hidden="true">
                  <Play size={15} fill="currentColor" />
                  Play video
                </span>
              </button>
            ) : null}
          </div>
          <div className="media-feature-copy">
            <div className="meta-stack">{item.category}</div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <div className="media-feature-actions">
              {item.videoWatchUrl ? (
                <Link
                  href={item.videoWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link inline-flex items-center gap-2"
                >
                  {item.videoEmbedUrl ? "Source" : "Play"}
                  <ArrowUpRight size={13} />
                </Link>
              ) : null}
              {item.href ? (
                <Link
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link inline-flex items-center gap-2"
                >
                  {item.ctaLabel ?? "Event"}
                  <ArrowUpRight size={13} />
                </Link>
              ) : null}
              {item.links?.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link inline-flex items-center gap-2"
                >
                  {link.label}
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
          </div>
        </article>
      ),
    }),
  );

  const mediaDialog = activeMedia?.videoEmbedUrl ? (
    <dialog
      ref={dialogRef}
      className="media-dialog-backdrop"
      aria-modal="true"
      aria-labelledby="media-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        setActiveMedia(null);
      }}
    >
      <div className="media-dialog-shell">
        <div className="media-dialog">
          <div className="media-dialog-header">
            <div>
              <div className="meta-stack">Speaking clip</div>
              <h3 id="media-dialog-title">{activeMedia.title}</h3>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setActiveMedia(null)}
              className="media-dialog-close"
              aria-label="Close media modal"
            >
              <X size={18} />
            </button>
          </div>
          <div className="media-dialog-frame">
            <iframe
              src={withAutoplay(activeMedia.videoEmbedUrl)}
              title={activeMedia.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </dialog>
  ) : null;

  return (
    <>
      <section
        id="speaking"
        data-nav-group="expertise"
        data-scene-label="Speaking & Media"
        className="page-layer controlled-section py-14 md:py-16 lg:py-12"
      >
        <Container>
          <ControlledScene
            eyebrow="Speaking & media"
            title="Speaking, interviews and event appearances"
            intro="Selected talks, workshops, media appearances, and public proof across Web3, blockchain privacy, ecosystem growth, and digital assets."
            items={mediaPanels}
            ariaLabel="Speaking and media appearances"
            panelClassName="media-scene-panel"
          />
        </Container>
      </section>

      {mediaDialog && typeof document !== "undefined"
        ? createPortal(mediaDialog, document.body)
        : null}
    </>
  );
}
