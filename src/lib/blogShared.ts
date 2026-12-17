// Blog rules that are safe to use in the browser (no Node libraries).

export const LIMITS = {
  title: 200,
  slug: 100,
  excerpt: 400,
  tags: 12,
  tag: 40,
  content: 200_000,
};

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === 'string' && slug.length <= LIMITS.slug && SLUG_RE.test(slug);
}

/** "My New Post: Part 2!" → "my-new-post-part-2" */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, LIMITS.slug)
    .replace(/-+$/g, '');
}

export const UNTITLED = 'Untitled draft';

/** Web address for a post whose title has no Latin letters (or no title yet), e.g. post-20261216-2216. */
export function fallbackSlug(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `post-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

/** Placeholder addresses can still be renamed from the title before the post is first published. */
export const isPlaceholderSlug = (slug: string) => /^post-\d{8}-\d{6}$/.test(slug);
