"use client";

import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  academicEvents,
  featuredCommunityEvents,
  remainingCommunityEvents,
} from "@/data/events";

export default function EventsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [showAllCommunity, setShowAllCommunity] =
    useState(false);

  const touchStartX = useRef<number | null>(null);
  const currentEvent = academicEvents[currentIndex];

  const visibleCommunityEvents = showAllCommunity
    ? [
        ...featuredCommunityEvents,
        ...remainingCommunityEvents,
      ]
    : featuredCommunityEvents;

  function previousSlide() {
    setCurrentIndex((current) =>
      current === 0
        ? academicEvents.length - 1
        : current - 1
    );
  }

  function nextSlide() {
    setCurrentIndex((current) =>
      current === academicEvents.length - 1
        ? 0
        : current + 1
    );
  }

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (paused || reducedMotion.matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setCurrentIndex((current) =>
        current === academicEvents.length - 1
          ? 0
          : current + 1
      );
    }, 6000);

    return () => window.clearInterval(timer);
  }, [paused]);

  function handleTouchStart(
    event: React.TouchEvent<HTMLDivElement>
  ) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(
    event: React.TouchEvent<HTMLDivElement>
  ) {
    if (touchStartX.current === null) {
      return;
    }

    const distance =
      event.changedTouches[0].clientX -
      touchStartX.current;

    if (Math.abs(distance) > 50) {
      if (distance > 0) {
        previousSlide();
      } else {
        nextSlide();
      }
    }

    touchStartX.current = null;
  }

  return (
    <>
      <section
        aria-labelledby="academic-events-heading"
        className="mb-14"
      >
        <h2
          id="academic-events-heading"
          className="mb-5 font-sans text-[13px] font-medium text-[var(--editorial-muted)]"
        >
          Academic events &amp; presentations
        </h2>

        <div
          className="group relative max-w-[720px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative aspect-[3/2] overflow-hidden bg-black/5 dark:bg-white/5">
            <Image
              key={currentEvent.image}
              src={currentEvent.image}
              alt={`${currentEvent.title}, ${currentEvent.activity}`}
              fill
              priority={currentIndex === 0}
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-contain"
            />

            <button
              type="button"
              onClick={previousSlide}
              aria-label="Show previous academic event"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-opacity md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <ChevronLeft
                className="h-5 w-5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={nextSlide}
              aria-label="Show next academic event"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-opacity md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 hover:bg-black/60 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <ChevronRight
                className="h-5 w-5"
                aria-hidden="true"
              />
            </button>
          </div>

          <div
            aria-live="polite"
            className="mt-3 flex items-start justify-between gap-6"
          >
            <div>
              <h3 className="font-sans text-base font-medium leading-6 text-[var(--editorial-ink)]">
                {currentEvent.title}
              </h3>

              <p className="mt-0.5 font-sans text-sm leading-6 text-[var(--editorial-muted)]">
                {currentEvent.activity}
              </p>

              {(currentEvent.location ||
                currentEvent.date) && (
                <p className="mt-1 font-sans text-[13px] leading-5 text-[var(--editorial-muted)]">
                  {currentEvent.location}
                  {currentEvent.location &&
                    currentEvent.date &&
                    " · "}
                  {currentEvent.date}
                </p>
              )}
            </div>

            <p className="shrink-0 font-sans text-[13px] tabular-nums text-[var(--editorial-muted)]">
              {currentIndex + 1} /{" "}
              {academicEvents.length}
            </p>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="community-events-heading"
        className="mb-14"
      >
        <div className="mb-5">
          <h2
            id="community-events-heading"
            className="font-sans text-[13px] font-medium text-[var(--editorial-muted)]"
          >
            Community engagement
          </h2>

          <p className="mt-1 max-w-2xl font-sans text-sm leading-6 text-[var(--editorial-muted)]">
            Selected educational, civic, and community
            initiatives.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCommunityEvents.map((event) => (
            <article key={event.image}>
              <div className="relative aspect-[4/3] overflow-hidden bg-black/5 dark:bg-white/5">
                <Image
                  src={event.image}
                  alt={`${event.title}, ${event.activity}`}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 260px"
                  className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </div>

              <h3 className="mt-2.5 font-sans text-[15px] font-medium leading-6 text-[var(--editorial-ink)]">
                {event.title}
              </h3>

              <p className="mt-0.5 font-sans text-[13px] leading-5 text-[var(--editorial-muted)]">
                {event.activity}
              </p>

              {(event.location || event.date) && (
                <p className="mt-1 font-sans text-[12px] leading-5 text-[var(--editorial-muted)]">
                  {event.location}
                  {event.location &&
                    event.date &&
                    " · "}
                  {event.date}
                </p>
              )}
            </article>
          ))}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={() =>
              setShowAllCommunity((current) => !current)
            }
            aria-expanded={showAllCommunity}
            className="font-sans text-sm text-[var(--editorial-accent)] underline decoration-[var(--editorial-accent)]/30 underline-offset-4 transition-opacity hover:opacity-70"
          >
            {showAllCommunity
              ? "Show fewer community events ↑"
              : `View more community events (${remainingCommunityEvents.length}) →`}
          </button>
        </div>
      </section>
    </>
  );
}