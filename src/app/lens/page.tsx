'use client';

import Image from 'next/image';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { lensCategories, lensPhotos, type LensCategory } from '@/data/lens';

const ff = "font-sans [font-feature-settings:'cv02','cv03','cv04','cv11']";

export default function LensPage() {
  const [filter, setFilter] = useState<LensCategory | 'All'>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  const photos = useMemo(
    () => (filter === 'All' ? lensPhotos : lensPhotos.filter((p) => p.category === filter)),
    [filter]
  );

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: lensPhotos.length };
    lensPhotos.forEach((p) => (c[p.category] = (c[p.category] ?? 0) + 1));
    return c;
  }, []);

  const close = useCallback(() => setOpenIndex(null), []);
  const prev = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length)),
    [photos.length]
  );
  const next = useCallback(
    () => setOpenIndex((i) => (i === null ? i : (i + 1) % photos.length)),
    [photos.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [openIndex, close, prev, next]);

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <main className="mx-auto w-full max-w-[1080px] px-6 pb-24 pt-16 md:px-10">
        <h1 className={`${ff} text-2xl font-semibold text-[var(--editorial-ink)] md:text-[32px] md:leading-10`}>
          Through My Lens
        </h1>
        <p className={`${ff} mt-1 max-w-[640px] text-sm leading-6 text-[var(--editorial-muted)] md:text-base md:leading-7`}>
          Places I&apos;ve walked through: nature, buildings, history, and everyday streets.
        </p>

        {/* Category filter */}
        <div className={`${ff} mt-10 flex flex-wrap gap-2`} role="tablist" aria-label="Filter photos">
          {(['All', ...lensCategories] as const).map((c) => {
            const active = filter === c;
            if (!counts[c]) return null;
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(c)}
                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? 'bg-[var(--editorial-ink)] text-[var(--editorial-bg)]'
                    : 'bg-[var(--editorial-chip)] text-[var(--editorial-muted)] hover:text-[var(--editorial-ink)]'
                }`}
              >
                {c} <span className="opacity-60">{counts[c]}</span>
              </button>
            );
          })}
        </div>

        {/* Photos keep their own shape: columns instead of a cropped grid */}
        <div className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3">
          {photos.map((p, i) => (
            <figure key={p.src} className="mb-5 break-inside-avoid">
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                aria-label={`${p.video ? 'Play video' : 'Open photo'}: ${p.title}`}
                className="group block w-full overflow-hidden rounded-md bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--editorial-accent)]"
              >
                <span className="relative block">
                  <Image
                    src={p.src}
                    alt={p.title}
                    width={p.width}
                    height={p.height}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 340px"
                    quality={85}
                    className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  {/* Title and details appear only on hover / keyboard focus */}
                  <span
                    className={`${ff} pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pb-3 pt-12 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100`}
                  >
                    <span className="block text-[15px] font-medium leading-6 text-white">{p.title}</span>
                    <span className="block text-[13px] leading-5 text-white/75">
                      {[p.category, p.place, p.date].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  {p.video && (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/30 backdrop-blur-sm">
                        <Play className="ml-0.5 h-6 w-6 fill-white" />
                      </span>
                    </span>
                  )}
                </span>
              </button>
            </figure>
          ))}
        </div>
      </main>

      {/* Full-screen viewer with the story */}
      {mounted &&
        current &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            className="fixed inset-0 z-[100] flex flex-col bg-[#0b0b0b] text-white lg:flex-row"
            onClick={close}
          >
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
              {current.video ? (
                <video
                  key={current.video}
                  src={current.video}
                  poster={current.src}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 h-full w-full object-contain p-3 md:p-6"
                />
              ) : (
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 75vw"
                  quality={90}
                  priority
                  className="object-contain p-3 md:p-6"
                />
              )}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 ring-1 ring-white/20 backdrop-blur-sm hover:bg-black/80"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/60 p-3 ring-1 ring-white/20 backdrop-blur-sm hover:bg-black/80"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>

            <aside
              className={`${ff} relative w-full shrink-0 border-t border-white/10 px-6 pb-6 pt-5 lg:w-[340px] lg:border-l lg:border-t-0 lg:pt-16`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
              <p className="text-[13px] text-white/50">
                {current.category} · {(openIndex ?? 0) + 1} / {photos.length}
              </p>
              <h2 className="mt-2 pr-10 !font-sans text-xl font-semibold leading-7 text-white">{current.title}</h2>
              {(current.place || current.date) && (
                <p className="mt-1 text-sm text-white/70">
                  {[current.place, current.date].filter(Boolean).join(' · ')}
                </p>
              )}
              {current.story && (
                <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-white/85">{current.story}</p>
              )}
            </aside>
          </div>,
          document.body
        )}
    </div>
  );
}
