# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server with Turbopack
npm run build    # Production build
npm run lint     # ESLint check
npm start        # Start production server
```

No test suite is configured.

## Environment Variables

Set in Vercel (and `.env.local` for local dev). There is **no database**.

```
EMAIL_USER=              # Gmail address; contact-form messages are emailed here
EMAIL_PASS=              # Gmail app password
BLOG_EDITOR_PASSWORD=    # password for the private /write editor
GITHUB_TOKEN=            # fine-grained token, Contents read/write on this repo (used by /write)
SECRET_KEY_ACCESS_TOKEN= # optional extra secret mixed into the /write session key
NEXT_PUBLIC_CAL_LINK=    # optional; Cal.com "username/event" (else src/lib/booking.ts)
```

## Architecture

Next.js App Router portfolio for Shahan Ahmed. Fully static content, no database (MongoDB, the admin dashboard, JWT login and Cloudinary uploads were removed in Dec 2026).

- **Blog:** Markdown files in `content/blog/*.md` (gray-matter frontmatter), read by `src/data/blogPosts.ts`. Rendered with `src/components/BlogMarkdown.tsx`. New posts are written at the private `/write` page (`src/app/write`, APIs in `src/app/api/write/*`, helpers `src/lib/blogEditor.ts`, `blogFormat.ts`, `blogShared.ts`), which commits Markdown to GitHub; Vercel redeploys.
- **Contact:** `POST /api/contact` validates and emails the message via `src/lib/email.ts` (Nodemailer/Gmail). Nothing is stored.
- **Booking:** Cal.com inline embed, `src/components/CalBooking.tsx`; link in `src/lib/booking.ts`.
- **Lens:** `/lens`, data in `src/data/lens.ts`, assets in `public/lens/`.
- **Events/photos:** `src/data/events.ts`, `src/components/PhotoTimeline.tsx`.
- `src/proxy.ts` — Edge middleware on `/api/*`: in-memory rate limits (production only; not distributed).
- `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/components/StructuredData.tsx` — SEO.
- `/project/[slug]` case studies are static hand-written pages.

### Deployment

Vercel (`vercel.json`), API functions in `iad1`, 30s max duration, security headers on `/api/*`.
