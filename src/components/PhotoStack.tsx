"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  academicEvents,
  featuredCommunityEvents,
  hackathonPhotos,
  remainingCommunityEvents,
  type HackathonItem,
} from "@/data/events";

// One stacked pile of every photo on the site. The presentation photo sits on
// top; clicking the pile opens a full-screen viewer to browse all of them.

type Photo = HackathonItem & { group: string };

const photos: Photo[] = [
  ...hackathonPhotos.map((p) => ({ ...p, group: "Hackathons" })),
  ...academicEvents.map((p) => ({ ...p, group: "Academic events" })),
  ...[...featuredCommunityEvents, ...remainingCommunityEvents].map((p) => ({
    ...p,
    group: "Community engagement",
  })),
];

const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";

export default function PhotoStack() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  const prev = useCallback(() => setIndex((i) => (i === 0 ? photos.length - 1 : i - 1)), []);
  const next = useCallback(() => setIndex((i) => (i === photos.length - 1 ? 0 : i + 1)), []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, prev, next]);

  const cover = photos[0];
  const current = photos[index];

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <section id="gallery" className="mb-16 scroll-mt-24 overflow-x-clip">
      <h2 className={`${ff} mb-5 text-sm font-medium text-[var(--editorial-muted)]`}>Gallery</h2>

      <button
        type="button"
        onClick={() => openAt(0)}
        aria-label={`Open gallery, ${photos.length} photos`}
        className="group relative ml-2 block w-[calc(100%-1rem)] max-w-[600px] text-left sm:ml-0 sm:w-full"
      >
        {/* Cards peeking out behind the cover */}
        <div className="relative aspect-[3/2]">
          {[photos[2], photos[1]].map((p, i) => (
            <div
              key={p.image}
              aria-hidden="true"
              className={`absolute inset-0 overflow-hidden rounded-md bg-[var(--editorial-chip)] shadow-sm ring-1 ring-black/5 transition-transform duration-300 ${
                i === 0
                  ? "translate-x-3 translate-y-2 rotate-[4deg] group-hover:translate-x-5 group-hover:rotate-[6deg]"
                  : "-translate-x-2 translate-y-1 -rotate-[3deg] group-hover:-translate-x-4 group-hover:-rotate-[5deg]"
              }`}
            >
              <Image src={p.image} alt="" fill sizes="600px" className={`object-cover ${p.position ?? ""} opacity-80`} />
            </div>
          ))}

          <div className="absolute inset-0 overflow-hidden rounded-md shadow-md ring-1 ring-black/5">
            <Image
              src={cover.image}
              alt={`${cover.title}, ${cover.activity}`}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 600px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <span
              className={`${ff} absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-[13px] font-medium text-white backdrop-blur-sm`}
            >
              {photos.length} photos · View all
            </span>
          </div>
        </div>
      </button>

      <p className={`${ff} mt-6 text-base font-medium text-[var(--editorial-ink)] md:text-lg`}>Latest: {cover.title}</p>
      <p className={`${ff} mt-0.5 text-sm leading-6 text-[var(--editorial-muted)] md:text-[15px]`}>
        Conferences, hackathons, teaching, and community work
      </p>

      {/* Full-screen viewer */}
      {mounted &&
        open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery"
            className="fixed inset-0 z-[100] flex flex-col bg-[#0b0b0b] text-white"
            onClick={() => setOpen(false)}
          >
            <div className={`${ff} flex items-center justify-between px-5 py-4 text-sm text-white/70`}>
              <span>
                {current.group} · {index + 1} / {photos.length}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close gallery"
                className="rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const d = e.changedTouches[0].clientX - touchX.current;
                if (Math.abs(d) > 50) (d > 0 ? prev : next)();
                touchX.current = null;
              }}
            >
              <Image
                key={current.image}
                src={current.image}
                alt={`${current.title}, ${current.activity}`}
                fill
                sizes="100vw"
                className="object-contain"
              />
              <button
                type="button"
                onClick={prev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 ring-1 ring-white/20 backdrop-blur-sm hover:bg-black/80 md:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3 ring-1 ring-white/20 backdrop-blur-sm hover:bg-black/80 md:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className={`${ff} px-5 pb-3 pt-4 text-center`} onClick={(e) => e.stopPropagation()}>
              <p className="text-base font-medium">{current.title}</p>
              <p className="mt-0.5 text-sm text-white/70">{current.activity}</p>
              {(current.location || current.date) && (
                <p className="mt-0.5 text-[13px] text-white/50">
                  {[current.location, current.date].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>

            {/* Thumbnail strip */}
            <div className="flex gap-2 overflow-x-auto px-5 pb-5" onClick={(e) => e.stopPropagation()}>
              {photos.map((p, i) => (
                <button
                  key={p.image}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  className={`relative h-14 w-20 shrink-0 overflow-hidden rounded transition-opacity ${
                    i === index ? "ring-2 ring-white" : "opacity-50 hover:opacity-90"
                  }`}
                >
                  <Image src={p.image} alt="" fill sizes="80px" className={`object-cover ${p.position ?? ""}`} />
                </button>
              ))}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}
