'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import {
  AvailabilityConfig,
  defaultAvailability,
  generateTimeSlots,
  getAvailabilityConfig,
  isDateAvailable,
} from '@/lib/availability';

// Inline booking calendar for the Contact page.
// Uses the same /api/availability settings (dashboard → Availability) and
// /api/appointments endpoint as the header "Talk to me" modal, so the slots
// shown here are exactly the ones the server will accept.

const featureSettings = "[font-feature-settings:'cv02','cv03','cv04','cv11']";
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Build YYYY-MM-DD from the calendar date itself (no UTC shift).
function toDateKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`;
}

const inputClass =
  'w-full rounded-md border border-[var(--editorial-border)] bg-[var(--editorial-card)] px-3 py-2.5 font-sans text-base text-[var(--editorial-ink)] placeholder:text-[var(--editorial-soft)] focus:border-[var(--editorial-accent)] focus:outline-none';

export default function BookingCalendar() {
  const [config, setConfig] = useState<AvailabilityConfig>(defaultAvailability);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timezone, setTimezone] = useState('America/New_York');
  const [form, setForm] = useState({ name: '', email: '', topic: '', details: '', website: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<{ date: Date; time: string } | null>(null);

  useEffect(() => {
    getAvailabilityConfig().then(setConfig);
    try {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York');
    } catch {
      /* keep default */
    }
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    fetch(`/api/appointments?date=${toDateKey(selectedDate)}`)
      .then((r) => (r.ok ? r.json() : { bookedSlots: [] }))
      .then((d) => setBookedSlots(d.bookedSlots || []))
      .catch(() => setBookedSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate]);

  const days = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const cells: (Date | null)[] = Array(new Date(year, m, 1).getDay()).fill(null);
    const count = new Date(year, m + 1, 0).getDate();
    for (let d = 1; d <= count; d++) cells.push(new Date(year, m, d));
    return cells;
  }, [month]);

  const slots = useMemo(
    () => (selectedDate ? generateTimeSlots(selectedDate, config) : []),
    [selectedDate, config]
  );

  const isOpen = (d: Date) => {
    // Check the day at midday so lead-time and UTC date conversions line up.
    const midday = new Date(d);
    midday.setHours(12, 0, 0, 0);
    return isDateAvailable(midday, config) && !config.blackoutDates.includes(toDateKey(d));
  };

  const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const canGoBack = month > thisMonth;

  const shiftMonth = (delta: number) =>
    setMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));

  const pickDate = (d: Date) => {
    setSelectedDate(d);
    setSelectedTime('');
    setError('');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          date: toDateKey(selectedDate),
          time: selectedTime,
          timezone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || 'Could not book this time. Please try another slot.');
        return;
      }
      setConfirmed({ date: selectedDate, time: selectedTime });
      setSelectedDate(null);
      setSelectedTime('');
      setForm({ name: '', email: '', topic: '', details: '', website: '' });
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className={`rounded-lg border border-[var(--editorial-border)] bg-[var(--editorial-card)] p-6 font-sans ${featureSettings}`}>
        <p className="text-lg font-semibold text-[var(--editorial-ink)]">Request received</p>
        <p className="mt-2 text-base leading-7 text-[var(--editorial-muted)]">
          {confirmed.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at{' '}
          {formatTime(confirmed.time)} ET. I&apos;ll confirm by email shortly.
        </p>
        <button
          type="button"
          onClick={() => setConfirmed(null)}
          className="mt-4 text-[13px] text-[var(--editorial-accent)] underline decoration-[var(--editorial-accent)]/40 underline-offset-4 hover:opacity-70"
        >
          [Book another time]
        </button>
      </div>
    );
  }

  return (
    <div className={`font-sans ${featureSettings}`}>
      <div className="grid gap-8 md:grid-cols-[1fr_14rem]">
        {/* Month calendar */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-semibold text-[var(--editorial-ink)]">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                disabled={!canGoBack}
                aria-label="Previous month"
                className="rounded-md p-1.5 text-[var(--editorial-muted)] hover:bg-[var(--editorial-chip)] disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="rounded-md p-1.5 text-[var(--editorial-muted)] hover:bg-[var(--editorial-chip)]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <div key={w} className="pb-2 text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--editorial-soft)]">
                {w}
              </div>
            ))}
            {days.map((d, i) => {
              if (!d) return <div key={`e${i}`} />;
              const open = isOpen(d);
              const selected = selectedDate && toDateKey(selectedDate) === toDateKey(d);
              return (
                <button
                  key={toDateKey(d)}
                  type="button"
                  disabled={!open}
                  onClick={() => pickDate(d)}
                  className={`h-11 rounded-md text-[15px] transition-colors ${
                    selected
                      ? 'bg-[var(--editorial-accent)] font-semibold text-white'
                      : open
                        ? 'bg-[var(--editorial-chip)] font-medium text-[var(--editorial-ink)] hover:bg-[var(--editorial-accent)]/15'
                        : 'cursor-default text-[var(--editorial-border)]'
                  }`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        <div>
          <p className="mb-4 text-lg font-semibold text-[var(--editorial-ink)]">
            {selectedDate
              ? selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
              : 'Pick a day'}
          </p>
          {!selectedDate ? (
            <p className="text-[15px] leading-6 text-[var(--editorial-muted)]">
              Highlighted days have open times. Each talk is {config.slotDuration} minutes.
            </p>
          ) : loadingSlots ? (
            <Loader2 className="h-5 w-5 animate-spin text-[var(--editorial-muted)]" />
          ) : slots.length === 0 ? (
            <p className="text-[15px] text-[var(--editorial-muted)]">No open times on this day.</p>
          ) : (
            <div className="grid max-h-[19rem] grid-cols-2 gap-2 overflow-y-auto pr-1 md:grid-cols-1">
              {slots.map((t) => {
                const booked = bookedSlots.includes(t);
                const active = selectedTime === t;
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={booked}
                    onClick={() => setSelectedTime(t)}
                    className={`rounded-md border px-3 py-2 text-[15px] transition-colors ${
                      active
                        ? 'border-[var(--editorial-accent)] bg-[var(--editorial-accent)] font-semibold text-white'
                        : booked
                          ? 'cursor-not-allowed border-[var(--editorial-border)] text-[var(--editorial-border)] line-through'
                          : 'border-[var(--editorial-border)] text-[var(--editorial-ink)] hover:border-[var(--editorial-accent)] hover:text-[var(--editorial-accent)]'
                    }`}
                  >
                    {formatTime(t)}
                  </button>
                );
              })}
            </div>
          )}
          <p className="mt-3 text-[12px] text-[var(--editorial-soft)]">Times shown in Eastern Time (ET)</p>
        </div>
      </div>

      {/* Details form appears once a time is chosen */}
      {selectedDate && selectedTime && (
        <form onSubmit={handleSubmit} className="mt-8 space-y-4 border-t border-[var(--editorial-border)] pt-8">
          <p className="text-base text-[var(--editorial-ink)]">
            <span className="font-semibold">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })},{' '}
              {formatTime(selectedTime)} ET
            </span>{' '}
            <span className="text-[var(--editorial-muted)]">· {config.slotDuration} min</span>
          </p>

          {error && <p className="rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-600">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <input name="name" value={form.name} onChange={handleChange} required maxLength={100} placeholder="Your name" className={inputClass} />
            <input name="email" type="email" value={form.email} onChange={handleChange} required maxLength={255} placeholder="Email" className={inputClass} />
          </div>
          <input name="topic" value={form.topic} onChange={handleChange} required minLength={3} maxLength={200} placeholder="What would you like to talk about?" className={inputClass} />
          <textarea name="details" value={form.details} onChange={handleChange} rows={3} maxLength={1000} placeholder="Anything I should know beforehand? (optional)" className={`${inputClass} resize-none`} />

          {/* Honeypot */}
          <div className="hidden" aria-hidden="true">
            <input name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--editorial-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--editorial-bg)] transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Booking…' : 'Request this time'}
          </button>
        </form>
      )}
    </div>
  );
}
