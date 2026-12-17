// Shared rules for blog post files (content/blog/<slug>.md).
// Used by the public blog (reading) and the /write editor (publishing).

import matter from 'gray-matter';
import { LIMITS, UNTITLED, fallbackSlug, isValidSlug, slugify } from './blogShared';

export { LIMITS, isValidSlug, slugify };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const BLOG_DIR = 'content/blog';

export interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  publishDate: string;
  createdAt: string;
  draft: boolean;
}

export interface PostInput {
  title: string;
  slug: string;
  excerpt: string;
  tags: string[];
  date: string; // YYYY-MM-DD
  content: string;
  draft: boolean;
}

function toDateString(value: unknown) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString().slice(0, 10);
  if (typeof value === 'string' && DATE_RE.test(value)) return value;
  return '';
}

/** Parse a post file. Returns null if it is not a usable post. */
export function parsePost(slug: string, raw: string): BlogPost | null {
  const { data, content } = matter(raw);
  const title = typeof data.title === 'string' ? data.title.trim() : '';
  const date = toDateString(data.date);
  if (!title || !date) return null;
  const tags = Array.isArray(data.tags) ? data.tags.filter((t): t is string => typeof t === 'string') : [];
  return {
    _id: slug,
    slug,
    title,
    excerpt: typeof data.excerpt === 'string' ? data.excerpt.trim() : '',
    tags,
    publishDate: date,
    createdAt: date,
    draft: data.draft === true,
    content: content.replace(/^\n+/, ''),
  };
}

/** Validate editor input; returns an error message or the cleaned post. */
export function validatePostInput(body: unknown): { error: string } | { post: PostInput } {
  if (!body || typeof body !== 'object') return { error: 'Invalid request.' };
  const b = body as Record<string, unknown>;

  const draft = b.draft === true;
  // Drafts can be saved without a title; publishing needs one.
  const rawTitle = typeof b.title === 'string' ? b.title.trim() : '';
  if (!rawTitle && !draft) return { error: 'Add a title before publishing.' };
  const title = rawTitle || UNTITLED;
  if (title.length > LIMITS.title) return { error: `Title must be under ${LIMITS.title} characters.` };

  const slug = typeof b.slug === 'string' && b.slug ? b.slug : slugify(title) || fallbackSlug();
  if (!isValidSlug(slug)) return { error: 'URL name may only use lowercase letters, numbers, and dashes.' };

  const excerpt = typeof b.excerpt === 'string' ? b.excerpt.trim() : '';
  if (excerpt.length > LIMITS.excerpt) return { error: `Summary must be under ${LIMITS.excerpt} characters.` };

  const rawTags = Array.isArray(b.tags) ? b.tags : [];
  const tags = Array.from(
    new Set(rawTags.filter((t): t is string => typeof t === 'string').map((t) => t.trim()).filter(Boolean))
  );
  if (tags.length > LIMITS.tags || tags.some((t) => t.length > LIMITS.tag)) {
    return { error: `Use up to ${LIMITS.tags} tags, each under ${LIMITS.tag} characters.` };
  }

  const date = typeof b.date === 'string' && DATE_RE.test(b.date) ? b.date : new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());

  const content = typeof b.content === 'string' ? b.content.replace(/\r\n/g, '\n') : '';
  if (!content.trim() && !draft) return { error: 'Write something before publishing.' };
  if (content.length > LIMITS.content) return { error: 'The post is too long.' };

  return { post: { title, slug, excerpt, tags, date, content, draft } };
}

/** Build the .md file text for a post. */
export function serializePost(post: PostInput) {
  const fm: Record<string, unknown> = { title: post.title, date: post.date, tags: post.tags, excerpt: post.excerpt };
  if (post.draft) fm.draft = true;
  const body = post.content.endsWith('\n') ? post.content : `${post.content}\n`;
  return matter.stringify(body, fm);
}
