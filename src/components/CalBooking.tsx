'use client';

import { useEffect, useState } from 'react';
import Cal, { getCalApi } from '@calcom/embed-react';
import { CAL_LINK } from '@/lib/booking';

// Cal.com handles availability, double-booking, time zones and confirmation emails.
const NAMESPACE = 'brief-talk';
const BRAND = { light: '#6b4eff', dark: '#ab98ff' };

function currentTheme(): 'light' | 'dark' {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export default function CalBooking() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Follow the site's light/dark toggle.
  useEffect(() => {
    setTheme(currentTheme());
    const observer = new MutationObserver(() => setTheme(currentTheme()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!CAL_LINK) return;
    (async () => {
      const cal = await getCalApi({ namespace: NAMESPACE });
      cal('ui', {
        theme,
        hideEventTypeDetails: false,
        layout: 'month_view',
        cssVarsPerTheme: { light: { 'cal-brand': BRAND.light }, dark: { 'cal-brand': BRAND.dark } },
      });
    })();
  }, [theme]);

  if (!CAL_LINK) {
    return (
      <p className="font-sans text-base leading-7 text-[var(--editorial-muted)]">
        Online booking is coming soon. In the meantime, send me a message above and I&apos;ll suggest a time.
      </p>
    );
  }

  return (
    <div className="min-h-[560px] w-full overflow-hidden rounded-md">
      <Cal
        namespace={NAMESPACE}
        calLink={CAL_LINK}
        style={{ width: '100%', height: '100%', overflow: 'auto' }}
        config={{ layout: 'month_view', theme }}
      />
    </div>
  );
}
