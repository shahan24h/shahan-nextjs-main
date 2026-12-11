"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  academicEvents,
  communityEvents,
  hackathonPhotos,
  type HackathonItem,
} from "@/data/events";

// Photo timeline: events grouped by year, newest first. Recent years are open;
// older years sit behind a "Show earlier years" toggle. Clicking any thumbnail
// opens a full-screen viewer that steps through every photo in timeline order.

type Photo = HackathonItem & { event: string; year: string; sortKey: number };

const MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

function sortKeyFor(date?: string) {
  if (!date) return 0;
  const year = Number(date.match(/\d{4}/)?.[0] ?? 0);
  const lower = date.toLowerCase();
  const month = MONTHS.findIndex((m) => lower.includes(m)) + 1;
  const day = Number(date.match(/\b(\d{1,2})\b/)?.[1] ?? 0);
  return year * 10000 + month * 100 + day;
}

const allPhotos: Photo[] = [...hackathonPhotos, ...academicEvents, ...communityEvents]
  .map((p) => ({
    ...p,
    event: p.title,
    year: p.date?.match(/\d{4}/)?.[0] ?? "Earlier",
    sortKey: sortKeyFor(p.date),
  }))
  .sort((a, b) => b.sortKey - a.sortKey);

type EventGroup = { key: string; title: string; meta: string; photos: { photo: Photo; index: number }[] };
type YearGroup = { year: string; events: EventGroup[] };

function buildYears(): YearGroup[] {
  const years: YearGroup[] = [];
  allPhotos.forEach((photo, index) => {
    let y = years.find((g) => g.year === photo.year);
    if (!y) {
      y = { year: photo.year, events: [] };
      years.push(y);
    }
    const key = `${photo.year}-${photo.title}`;
    let e = y.events.find((ev) => ev.key === key);
    if (!e) {
      e = { key, title: photo.title, meta: "", photos: [] };
      y.events.push(e);
    }
    e.photos.push({ photo, index });
  });
  // Event description: combine distinct photo captions when they fit; otherwise use the first.
  years.forEach((y) =>
    y.events.forEach((e) => {
      const acts = Array.from(new Set(e.photos.map(({ photo }) => photo.activity)));
      const activity = acts.join(" · ").length <= 110 ? acts.join(" · ") : acts[0];
      e.meta = [activity, e.photos[0].photo.location].filter(Boolean).join(" · ");
    })
  );
  return years;
}

const RECENT_YEARS = 2; // number of year groups shown before "Show earlier years"
const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";

export default function PhotoTimeline() {
  const photos = allPhotos;
  const years = useMemo(buildYears, []);
  const [showAll, setShowAll] = useState(false);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  const prev = useCallback(() => setIndex((i) => (i === 0 ? photos.length - 1 : i - 1)), [photos.length]);
  const next = useCallback(() => setIndex((i) => (i === photos.length - 1 ? 0 : i + 1)), [photos.length]);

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

  const current = photos[index];
  const visibleYears = showAll ? years : years.slice(0, RECENT_YEARS);
  const hidden = years.slice(RECENT_YEARS);
  const hiddenRange =
    hidden.length > 0
      ? `${hidden.filter((y) => y.year !== "Earlier").slice(-1)[0]?.year ?? ""}–${hidden[0].year}`
      : "";

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };

  return (
    <section id="gallery" className="mb-16 scroll-mt-24">
      <h2 className={`${ff} mb-6 text-sm font-medium text-[var(--editorial-muted)]`}>
        Talks, events &amp; photos
      </h2>

      <div className="space-y-10">
        {visibleYears.map((y) => (
          <div key={y.year} className="grid gap-4 md:grid-cols-[5rem_1fr] md:gap-8">
            <p className={`${ff} text-lg font-semibold text-[var(--editorial-ink)] md:pt-0.5`}>{y.year}</p>
            <div className="space-y-7">
              {y.events.map((ev) => (
                <div key={ev.key}>
                  <p className={`${ff} text-base font-medium leading-6 text-[var(--editorial-ink)] md:text-[17px]`}>
                    {ev.title}
                  </p>
                  {ev.meta && (
                    <p className={`${ff} mt-0.5 text-sm leading-6 text-[var(--editorial-muted)]`}>{ev.meta}</p>
                  )}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {ev.photos.map(({ photo, index: i }) => (
                      <button
                        key={photo.image}
                        type="button"
                        onClick={() => openAt(i)}
                        aria-label={`Open photo: ${photo.title}, ${photo.activity}`}
                        className="group relative h-20 w-28 overflow-hidden rounded bg-black/5 md:h-24 md:w-32"
                      >
                        <Image
                          src={photo.image}
                          alt=""
                          fill
                          sizes="128px"
                          className={`object-cover ${photo.position ?? ""} transition-transform duration-300 group-hover:scale-105`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {hidden.length > 0 && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          aria-expanded={showAll}
          className={`${ff} mt-8 text-sm text-[var(--editorial-accent)] underline decoration-[var(--editorial-accent)]/30 underline-offset-4 hover:opacity-70`}
        >
          {showAll ? "Show fewer years ↑" : `Show earlier years (${hiddenRange}) →`}
        </button>
      )}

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
                {current.event} · {index + 1} / {photos.length}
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
