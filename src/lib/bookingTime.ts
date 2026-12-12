// Time-zone-safe booking helpers.
//
// All availability (weekly hours, blackout dates, slot times) is defined in the
// owner's business time zone, America/New_York. These helpers work purely from
// "YYYY-MM-DD" date keys and "HH:MM" times, and convert to real instants with
// Intl, so they give the same answer on a UTC server (Vercel) and in any
// visitor's browser.

import type { AvailabilityConfig } from './availability';

export const BUSINESS_TZ = 'America/New_York';

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;
const TIME_KEY = /^\d{2}:\d{2}$/;

export function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && DATE_KEY.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}

export function isTimeKey(value: unknown): value is string {
  if (typeof value !== 'string' || !TIME_KEY.test(value)) return false;
  const [h, m] = value.split(':').map(Number);
  return h < 24 && m < 60;
}

/** Wall-clock parts of an instant in a time zone. */
function partsIn(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), second: get('second') };
}

/** Offset (ms) of a time zone from UTC at a given instant. */
function offsetMs(instant: Date, timeZone: string) {
  const p = partsIn(instant, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** "2026-12-14" + "09:30" in New York → the real instant (a UTC Date). */
export function businessTimeToInstant(dateKey: string, time: string, timeZone = BUSINESS_TZ): Date {
  const [y, mo, d] = dateKey.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  // Two passes handle daylight-saving transitions.
  let instant = guess - offsetMs(new Date(guess), timeZone);
  instant = guess - offsetMs(new Date(instant), timeZone);
  return new Date(instant);
}

/** Instant → { dateKey, time } in New York. */
export function instantToBusinessTime(instant: Date, timeZone = BUSINESS_TZ) {
  const p = partsIn(instant, timeZone);
  const pad = (n: number) => String(n).padStart(2, '0');
  return { dateKey: `${p.year}-${pad(p.month)}-${pad(p.day)}`, time: `${pad(p.hour)}:${pad(p.minute)}` };
}

/** Day of week (0 = Sunday) of a calendar date key; independent of time zone. */
export function weekdayOf(dateKey: string) {
  return new Date(`${dateKey}T12:00:00Z`).getUTCDay();
}

export function addDays(dateKey: string, days: number) {
  const d = new Date(`${dateKey}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Start (inclusive) and end (exclusive) instants of a New York calendar day. */
export function businessDayRange(dateKey: string) {
  return {
    start: businessTimeToInstant(dateKey, '00:00'),
    end: businessTimeToInstant(addDays(dateKey, 1), '00:00'),
  };
}

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const toTime = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;

/** Every slot start time on the weekly schedule for this date (ignores lead time). */
export function scheduledSlots(dateKey: string, config: AvailabilityConfig): string[] {
  if (config.blackoutDates.includes(dateKey)) return [];
  const day = config.weeklySchedule.find((s) => s.day === weekdayOf(dateKey));
  if (!day || !day.available) return [];

  const step = config.slotDuration + config.bufferBetweenSlots;
  const slots: string[] = [];
  for (const range of day.slots) {
    const end = toMinutes(range.end);
    for (let t = toMinutes(range.start); t + config.slotDuration <= end; t += step) {
      slots.push(toTime(t));
    }
  }
  return slots;
}

/** Can a slot starting at this instant still be booked (lead time and advance window)? */
export function withinBookingWindow(start: Date, config: AvailabilityConfig, now = new Date()) {
  const earliest = now.getTime() + config.minLeadTime * 60 * 60 * 1000;
  const latest = now.getTime() + config.maxAdvanceBooking * 24 * 60 * 60 * 1000;
  return start.getTime() >= earliest && start.getTime() <= latest;
}

/** Slots on this date that a visitor can actually book right now. */
export function bookableSlots(dateKey: string, config: AvailabilityConfig, now = new Date()): string[] {
  return scheduledSlots(dateKey, config).filter((time) =>
    withinBookingWindow(businessTimeToInstant(dateKey, time), config, now)
  );
}

/** Format an instant for people, e.g. "Monday, December 14, 2026, 9:30 AM EST". */
export function formatInstant(instant: Date, timeZone = BUSINESS_TZ) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(instant);
}

/** A visitor-supplied IANA time zone, or New York if it is missing or invalid. */
export function safeTimeZone(value: unknown) {
  if (typeof value !== 'string' || value.length > 64) return BUSINESS_TZ;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return value;
  } catch {
    return BUSINESS_TZ;
  }
}
